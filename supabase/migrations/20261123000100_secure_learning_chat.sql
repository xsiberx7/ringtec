-- BURTEKS-AI secure one-to-one learning chat.
-- Apply in Supabase SQL Editor. No public rooms, media uploads, or anonymous access.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 2 and 40),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (sender_id <> recipient_id)
);
create unique index if not exists contact_requests_one_pending
  on public.contact_requests(sender_id, recipient_id) where status = 'pending';
create index if not exists contact_requests_recipient_pending
  on public.contact_requests(recipient_id, created_at desc) where status = 'pending';

create table if not exists public.friendships (
  user_low uuid not null references public.profiles(id) on delete cascade,
  user_high uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_low, user_high),
  check (user_low < user_high)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  friendship_low uuid not null,
  friendship_high uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(friendship_low, friendship_high),
  foreign key (friendship_low, friendship_high)
    references public.friendships(user_low, user_high) on delete cascade
);

create table if not exists public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists messages_conversation_created
  on public.messages(conversation_id, created_at desc);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table if not exists public.message_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  message_id uuid not null references public.messages(id) on delete cascade,
  reason text not null check (char_length(reason) between 5 and 300),
  status text not null default 'pending' check (status in ('pending','reviewed','resolved')),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(reporter_id, message_id)
);

create or replace function public.create_chat_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  safe_username text := lower(coalesce(new.raw_user_meta_data ->> 'username',''));
  safe_display_name text := trim(coalesce(new.raw_user_meta_data ->> 'display_name',''));
begin
  if safe_username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Geçerli bir kullanıcı adı gerekli (3-24 harf, rakam veya alt çizgi).';
  end if;
  if char_length(safe_display_name) not between 2 and 40 then
    raise exception 'Görünen ad 2-40 karakter olmalıdır.';
  end if;
  insert into public.profiles(id, username, display_name)
  values (new.id, safe_username, safe_display_name);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_chat_profile on auth.users;
create trigger on_auth_user_created_chat_profile
  after insert on auth.users
  for each row execute function public.create_chat_profile();

create or replace function public.find_profile_by_username(p_username text)
returns table(id uuid, username text, display_name text)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.username, p.display_name
  from public.profiles p
  where auth.uid() is not null
    and p.username = lower(trim(p_username))
    and p.id <> auth.uid()
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
  limit 1;
$$;

create or replace function public.send_contact_request(p_username text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  target_id uuid;
  request_id uuid;
  actor uuid := auth.uid();
begin
  if actor is null then raise exception 'Giriş gerekli.'; end if;
  perform pg_advisory_xact_lock(hashtext(actor::text));
  select p.id into target_id from public.profiles p
    where p.username = lower(trim(p_username)) limit 1;
  if target_id is null or target_id = actor then raise exception 'Kullanıcı bulunamadı.'; end if;
  if exists (select 1 from public.user_blocks b where
    (b.blocker_id = actor and b.blocked_id = target_id) or
    (b.blocker_id = target_id and b.blocked_id = actor)) then
    raise exception 'Bu kullanıcıyla iletişim isteği gönderilemiyor.';
  end if;
  if exists (select 1 from public.friendships f where
    f.user_low = least(actor,target_id) and f.user_high = greatest(actor,target_id)) then
    raise exception 'Bu kullanıcı zaten kişilerinizde.';
  end if;
  if (select count(*) from public.contact_requests r
      where r.sender_id = actor and r.created_at > now() - interval '24 hours') >= 20 then
    raise exception 'Günlük iletişim isteği sınırına ulaşıldı.';
  end if;
  insert into public.contact_requests(sender_id,recipient_id)
    values(actor,target_id) returning id into request_id;
  return request_id;
exception when unique_violation then
  raise exception 'Bekleyen bir istek zaten var.';
end;
$$;

create or replace function public.accept_contact_request(p_request_id uuid)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  request_row public.contact_requests%rowtype;
  low_id uuid;
  high_id uuid;
  conversation_id uuid;
begin
  select * into request_row from public.contact_requests
    where id = p_request_id and recipient_id = auth.uid()
      and status = 'pending' for update;
  if not found then raise exception 'Bekleyen istek bulunamadı.'; end if;
  if exists (select 1 from public.user_blocks b where
    (b.blocker_id = request_row.sender_id and b.blocked_id = request_row.recipient_id) or
    (b.blocker_id = request_row.recipient_id and b.blocked_id = request_row.sender_id)) then
    raise exception 'Bu istek kabul edilemiyor.';
  end if;
  low_id := least(request_row.sender_id,request_row.recipient_id);
  high_id := greatest(request_row.sender_id,request_row.recipient_id);
  insert into public.friendships(user_low,user_high) values(low_id,high_id)
    on conflict do nothing;
  update public.contact_requests set status='accepted', responded_at=now() where id=p_request_id;
  insert into public.conversations(friendship_low,friendship_high)
    values(low_id,high_id)
    on conflict(friendship_low,friendship_high) do update set updated_at=now()
    returning id into conversation_id;
  insert into public.conversation_members(conversation_id,user_id)
    values(conversation_id,low_id),(conversation_id,high_id)
    on conflict do nothing;
  return conversation_id;
end;
$$;

create or replace function public.decline_contact_request(p_request_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.contact_requests set status='declined',responded_at=now()
    where id=p_request_id and recipient_id=auth.uid() and status='pending';
  if not found then raise exception 'Bekleyen istek bulunamadı.'; end if;
end;
$$;

create or replace function public.block_user(p_user_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or p_user_id = auth.uid() then raise exception 'İşlem geçersiz.'; end if;
  insert into public.user_blocks(blocker_id,blocked_id) values(auth.uid(),p_user_id)
    on conflict do nothing;
end;
$$;

create or replace function public.report_message(p_message_id uuid, p_reason text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare report_id uuid;
begin
  if not exists (
    select 1 from public.messages m
    join public.conversation_members cm on cm.conversation_id=m.conversation_id
    where m.id=p_message_id and cm.user_id=auth.uid()
  ) then raise exception 'Mesaj bulunamadı veya erişim yok.'; end if;
  insert into public.message_reports(reporter_id,message_id,reason)
    values(auth.uid(),p_message_id,left(trim(p_reason),300))
    returning id into report_id;
  return report_id;
exception when unique_violation then
  raise exception 'Bu mesajı daha önce bildirdiniz.';
end;
$$;

create or replace function public.enforce_chat_message_rate()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtext(new.sender_id::text));
  if new.sender_id <> auth.uid() then raise exception 'Gönderen kimliği geçersiz.'; end if;
  if (select count(*) from public.messages m
      where m.sender_id=new.sender_id and m.created_at > now()-interval '1 minute') >= 8 then
    raise exception 'Çok hızlı mesaj gönderiyorsunuz. Biraz bekleyin.';
  end if;
  if (select count(*) from public.messages m
      where m.sender_id=new.sender_id and m.created_at > now()-interval '1 day') >= 300 then
    raise exception 'Günlük mesaj sınırına ulaşıldı.';
  end if;
  return new;
end;
$$;

create or replace function public.update_conversation_timestamp()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.conversations set updated_at=now() where id=new.conversation_id;
  return new;
end;
$$;

create or replace function public.broadcast_chat_message_id()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  -- Broadcast contains only an opaque ID. Clients must fetch message text through RLS.
  perform realtime.send(
    jsonb_build_object('message_id',new.id,'conversation_id',new.conversation_id),
    'new_message',
    'conversation:' || new.conversation_id::text,
    true
  );
  return new;
end;
$$;

drop trigger if exists messages_rate_limit on public.messages;
create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.enforce_chat_message_rate();
drop trigger if exists messages_update_conversation on public.messages;
create trigger messages_update_conversation after insert on public.messages
  for each row execute function public.update_conversation_timestamp();
drop trigger if exists messages_broadcast_id on public.messages;
create trigger messages_broadcast_id after insert on public.messages
  for each row execute function public.broadcast_chat_message_id();

alter table public.profiles enable row level security;
alter table public.contact_requests enable row level security;
alter table public.friendships enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.user_blocks enable row level security;
alter table public.message_reports enable row level security;

grant select on public.profiles, public.contact_requests, public.friendships,
  public.conversations, public.conversation_members, public.messages, public.user_blocks to authenticated;
grant insert on public.messages to authenticated;
grant insert, delete on public.user_blocks to authenticated;
grant insert, select, update on public.message_reports to authenticated;

create or replace function public.is_chat_contact(p_other_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and p_other_id <> auth.uid()
    and not exists (select 1 from public.user_blocks b where
      (b.blocker_id=auth.uid() and b.blocked_id=p_other_id) or
      (b.blocker_id=p_other_id and b.blocked_id=auth.uid()))
    and (
      exists (select 1 from public.friendships f where
        f.user_low=least(auth.uid(),p_other_id) and f.user_high=greatest(auth.uid(),p_other_id))
      or exists (select 1 from public.contact_requests r where
        r.status='pending' and ((r.sender_id=auth.uid() and r.recipient_id=p_other_id)
          or (r.sender_id=p_other_id and r.recipient_id=auth.uid())))
    );
$$;

create or replace function public.is_chat_conversation_member(p_conversation_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id=p_conversation_id and cm.user_id=auth.uid()
  );
$$;

create or replace function public.is_chat_conversation_active(p_conversation_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.conversations c
    join public.friendships f on f.user_low=c.friendship_low and f.user_high=c.friendship_high
    where c.id=p_conversation_id
      and exists (select 1 from public.conversation_members own
        where own.conversation_id=c.id and own.user_id=auth.uid())
      and not exists (select 1 from public.user_blocks b where
        (b.blocker_id=auth.uid() and b.blocked_id=case when c.friendship_low=auth.uid() then c.friendship_high else c.friendship_low end)
        or (b.blocker_id=case when c.friendship_low=auth.uid() then c.friendship_high else c.friendship_low end and b.blocked_id=auth.uid()))
  );
$$;

drop policy if exists "profile self or accepted contact" on public.profiles;
create policy "profile self or accepted contact" on public.profiles for select to authenticated
using (id=(select auth.uid()) or public.is_chat_contact(id));

drop policy if exists "contact request participants" on public.contact_requests;
create policy "contact request participants" on public.contact_requests for select to authenticated
using (
  (sender_id=(select auth.uid()) or recipient_id=(select auth.uid()))
  and not exists (select 1 from public.user_blocks b where
    (b.blocker_id=(select auth.uid()) and b.blocked_id=contact_requests.sender_id) or
    (b.blocker_id=contact_requests.sender_id and b.blocked_id=(select auth.uid())) or
    (b.blocker_id=(select auth.uid()) and b.blocked_id=contact_requests.recipient_id) or
    (b.blocker_id=contact_requests.recipient_id and b.blocked_id=(select auth.uid())))
);

drop policy if exists "friendship participants" on public.friendships;
create policy "friendship participants" on public.friendships for select to authenticated
using (
  (user_low=(select auth.uid()) or user_high=(select auth.uid()))
  and not exists (select 1 from public.user_blocks b where
    (b.blocker_id=(select auth.uid()) and b.blocked_id=case when user_low=(select auth.uid()) then user_high else user_low end) or
    (b.blocker_id=case when user_low=(select auth.uid()) then user_high else user_low end and b.blocked_id=(select auth.uid())))
);

drop policy if exists "conversation members only" on public.conversations;
create policy "conversation members only" on public.conversations for select to authenticated
using (
  public.is_chat_conversation_member(id)
  and public.is_chat_conversation_active(id)
);

drop policy if exists "conversation participant list" on public.conversation_members;
create policy "conversation participant list" on public.conversation_members for select to authenticated
using (
  public.is_chat_conversation_member(conversation_id)
  and public.is_chat_conversation_active(conversation_id)
);

drop policy if exists "message participants read" on public.messages;
create policy "message participants read" on public.messages for select to authenticated
using (
  public.is_chat_conversation_member(conversation_id)
  and public.is_chat_conversation_active(conversation_id)
);

drop policy if exists "message sender inserts in accepted chat" on public.messages;
create policy "message sender inserts in accepted chat" on public.messages for insert to authenticated
with check (
  sender_id=(select auth.uid())
  and public.is_chat_conversation_member(conversation_id)
  and public.is_chat_conversation_active(conversation_id)
);

drop policy if exists "users manage own blocks" on public.user_blocks;
create policy "users manage own blocks" on public.user_blocks for select to authenticated using (blocker_id=(select auth.uid()));
drop policy if exists "users create own blocks" on public.user_blocks;
create policy "users create own blocks" on public.user_blocks for insert to authenticated with check (blocker_id=(select auth.uid()));
drop policy if exists "users remove own blocks" on public.user_blocks;
create policy "users remove own blocks" on public.user_blocks for delete to authenticated using (blocker_id=(select auth.uid()));

drop policy if exists "moderators review message reports" on public.message_reports;
create policy "moderators review message reports" on public.message_reports for select to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator');
drop policy if exists "moderators update message reports" on public.message_reports;
create policy "moderators update message reports" on public.message_reports for update to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'moderator');

drop policy if exists "reporter files message reports" on public.message_reports;
create policy "reporter files message reports" on public.message_reports for insert to authenticated
with check (
  reporter_id=(select auth.uid()) and exists (
    select 1 from public.messages m join public.conversation_members cm
      on cm.conversation_id=m.conversation_id
    where m.id=message_reports.message_id and cm.user_id=(select auth.uid())
  )
);

drop policy if exists "chat members receive private notifications" on realtime.messages;
create policy "chat members receive private notifications" on realtime.messages
for select to authenticated using (
  extension='broadcast'
  and public.is_chat_conversation_member(
    nullif(split_part((select realtime.topic()),':',2),'')::uuid
  )
  and public.is_chat_conversation_active(
    nullif(split_part((select realtime.topic()),':',2),'')::uuid
  )
);

revoke all on function public.is_chat_contact(uuid) from public, anon;
revoke all on function public.is_chat_conversation_member(uuid) from public, anon;
revoke all on function public.is_chat_conversation_active(uuid) from public, anon;
grant execute on function public.is_chat_contact(uuid) to authenticated;
grant execute on function public.is_chat_conversation_member(uuid) to authenticated;
grant execute on function public.is_chat_conversation_active(uuid) to authenticated;

revoke all on function public.find_profile_by_username(text) from public, anon;
revoke all on function public.send_contact_request(text) from public, anon;
revoke all on function public.accept_contact_request(uuid) from public, anon;
revoke all on function public.decline_contact_request(uuid) from public, anon;
revoke all on function public.block_user(uuid) from public, anon;
revoke all on function public.report_message(uuid,text) from public, anon;
grant execute on function public.find_profile_by_username(text) to authenticated;
grant execute on function public.send_contact_request(text) to authenticated;
grant execute on function public.accept_contact_request(uuid) to authenticated;
grant execute on function public.decline_contact_request(uuid) to authenticated;
grant execute on function public.block_user(uuid) to authenticated;
grant execute on function public.report_message(uuid,text) to authenticated;

-- In Supabase Dashboard, set Realtime > Settings > Allow public access to OFF.
