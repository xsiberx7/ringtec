-- BURTEKS-AI developer console: database-enforced privileged access.
-- Apply after 20261123000100_secure_learning_chat.sql.
create table if not exists public.developer_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('OWNER','DEVELOPER','ADMIN')),
  permissions text[] not null default array['system.read','users.read'],
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.developer_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check (char_length(action) between 3 and 80),
  target_user_id uuid references auth.users(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists developer_audit_log_created
  on public.developer_audit_log(created_at desc);
create index if not exists developer_audit_log_actor
  on public.developer_audit_log(actor_id, created_at desc);

alter table public.developer_admins enable row level security;
alter table public.developer_audit_log enable row level security;
revoke all on public.developer_admins from anon, authenticated;
revoke all on public.developer_audit_log from anon, authenticated;

create or replace function public.developer_has_permission(p_permission text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.developer_admins a
    where a.user_id = auth.uid()
      and a.is_active
      and (a.role = 'OWNER' or p_permission = any(a.permissions))
  );
$$;

create or replace function public.developer_current_access()
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  access_row public.developer_admins%rowtype;
begin
  select * into access_row from public.developer_admins a
    where a.user_id = auth.uid() and a.is_active;
  if not found then
    raise exception 'Geliştirici paneli erişim yetkisi gerekli.' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'role', access_row.role,
    'permissions', case when access_row.role = 'OWNER' then
      to_jsonb(array['system.read','users.read','users.manage','admins.manage','moderation.read','moderation.manage'])
      else to_jsonb(access_row.permissions) end
  );
end;
$$;

create or replace function public.developer_console_overview()
returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.developer_has_permission('system.read') then
    raise exception 'Geliştirici paneli erişim yetkisi gerekli.' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total_users', (select count(*) from auth.users),
    'active_users', (select count(*) from auth.users where banned_until is null or banned_until < now()),
    'admin_count', (select count(*) from public.developer_admins where is_active),
    'pending_reports', case when public.developer_has_permission('moderation.read') then (select count(*) from public.message_reports where status = 'pending') else null end
  );
end;
$$;

create or replace function public.developer_list_users(p_limit integer default 50, p_offset integer default 0)
returns table (
  user_id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  banned_until timestamptz,
  admin_role text,
  username text,
  display_name text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.developer_has_permission('users.read') then
    raise exception 'Kullanıcıları görüntüleme yetkisi gerekli.' using errcode = '42501';
  end if;
  if p_limit is null or p_offset is null or p_limit < 1 or p_limit > 100 or p_offset < 0 or p_offset > 100000 then
    raise exception 'Sayfalama sınırı geçersiz.';
  end if;
  return query
    select u.id, u.email::text, u.created_at, u.last_sign_in_at, u.banned_until,
           a.role, p.username, p.display_name
    from auth.users u
    left join public.developer_admins a on a.user_id = u.id and a.is_active
    left join public.profiles p on p.id = u.id
    order by u.created_at desc
    limit p_limit offset p_offset;
end;
$$;

create or replace function public.developer_set_user_ban(p_user_id uuid, p_banned boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  target_role text;
begin
  if not public.developer_has_permission('users.manage') then
    raise exception 'Kullanıcı yönetme yetkisi gerekli.' using errcode = '42501';
  end if;
  if p_user_id is null or p_banned is null or p_user_id = auth.uid() then
    raise exception 'Bu kullanıcı işlemi geçersiz.';
  end if;
  select a.role into target_role from public.developer_admins a
    where a.user_id = p_user_id and a.is_active;
  if target_role is not null then
    raise exception 'Geliştirici hesapları bu panelden askıya alınamaz.';
  end if;
  update auth.users
    set banned_until = case when p_banned then now() + interval '100 years' else null end
    where id = p_user_id;
  if not found then raise exception 'Kullanıcı bulunamadı.'; end if;
  insert into public.developer_audit_log(actor_id, action, target_user_id, metadata)
    values(auth.uid(), case when p_banned then 'USER_SUSPENDED' else 'USER_REACTIVATED' end,
      p_user_id, jsonb_build_object('source','developer_console'));
end;
$$;

create or replace function public.developer_set_admin_role(
  p_user_id uuid, p_role text, p_permissions text[] default array['system.read','users.read']
)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  allowed_permissions constant text[] := array[
    'system.read','users.read','users.manage','admins.manage',
    'moderation.read','moderation.manage'
  ];
begin
  if not exists (
    select 1 from public.developer_admins a
    where a.user_id = auth.uid() and a.is_active and a.role = 'OWNER'
  ) then
    raise exception 'Yalnızca sistem sahibi geliştirici yetki atayabilir.' using errcode = '42501';
  end if;
  if p_user_id is null or p_role is null or p_role not in ('DEVELOPER','ADMIN') then
    raise exception 'Atanacak rol geçersiz; OWNER rolü yalnızca ilk kurulumla tanımlanır.';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_user_id) then
    raise exception 'Hedef kullanıcı bulunamadı.';
  end if;
  if exists (select 1 from public.developer_admins a where a.user_id = p_user_id and a.role = 'OWNER') then
    raise exception 'OWNER erişimi panelden değiştirilemez.';
  end if;
  if p_permissions is null or cardinality(p_permissions) = 0
     or exists (select 1 from unnest(p_permissions) as granted(permission) where not (granted.permission = any(allowed_permissions))) then
    raise exception 'İzin listesinde desteklenmeyen bir yetki var.';
  end if;
  insert into public.developer_admins(user_id, role, permissions, is_active, created_by, updated_at)
    values(p_user_id, p_role, p_permissions, true, auth.uid(), now())
  on conflict(user_id) do update
    set role = excluded.role, permissions = excluded.permissions,
        is_active = true, updated_at = now();
  insert into public.developer_audit_log(actor_id, action, target_user_id, metadata)
    values(auth.uid(), 'ADMIN_ROLE_ASSIGNED', p_user_id,
      jsonb_build_object('role',p_role,'permissions',to_jsonb(p_permissions)));
end;
$$;

create or replace function public.developer_remove_admin(p_user_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  target_role text;
begin
  if not exists (
    select 1 from public.developer_admins a
    where a.user_id = auth.uid() and a.is_active and a.role = 'OWNER'
  ) then
    raise exception 'Yalnızca sistem sahibi geliştirici yönetici erişimini kaldırabilir.' using errcode = '42501';
  end if;
  if p_user_id is null or p_user_id = auth.uid() then
    raise exception 'Kendi sistem sahibi erişiminizi bu panelden kaldıramazsınız.';
  end if;
  select a.role into target_role from public.developer_admins a where a.user_id = p_user_id;
  if target_role is null then raise exception 'Hedef hesapta yönetici erişimi bulunamadı.'; end if;
  if target_role = 'OWNER' then raise exception 'OWNER erişimi bu panelden kaldırılamaz.'; end if;
  delete from public.developer_admins where user_id = p_user_id;
  insert into public.developer_audit_log(actor_id, action, target_user_id)
    values(auth.uid(), 'ADMIN_ACCESS_REMOVED', p_user_id);
end;
$$;

create or replace function public.developer_list_reports(p_limit integer default 50)
returns table (
  report_id uuid,
  reporter_id uuid,
  message_id uuid,
  reason text,
  status text,
  created_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.developer_has_permission('moderation.read') then
    raise exception 'Bildirimleri görüntüleme yetkisi gerekli.' using errcode = '42501';
  end if;
  if p_limit is null or p_limit < 1 or p_limit > 100 then raise exception 'Liste sınırı geçersiz.'; end if;
  return query
    select r.id, r.reporter_id, r.message_id, r.reason, r.status, r.created_at
    from public.message_reports r
    order by r.created_at desc limit p_limit;
end;
$$;

create or replace function public.developer_update_report(p_report_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.developer_has_permission('moderation.manage') then
    raise exception 'Bildirim yönetme yetkisi gerekli.' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('reviewed','resolved') then raise exception 'Bildirim durumu geçersiz.'; end if;
  update public.message_reports
    set status = p_status, reviewed_at = now(), reviewed_by = auth.uid()
    where id = p_report_id;
  if not found then raise exception 'Bildirim bulunamadı.'; end if;
  insert into public.developer_audit_log(actor_id, action, metadata)
    values(auth.uid(), 'MESSAGE_REPORT_UPDATED',
      jsonb_build_object('report_id',p_report_id,'status',p_status));
end;
$$;

create or replace function public.developer_list_audit_log(p_limit integer default 50)
returns table (
  audit_id bigint,
  actor_email text,
  action text,
  target_email text,
  metadata jsonb,
  created_at timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.developer_has_permission('system.read') then
    raise exception 'Denetim kayıtlarını görüntüleme yetkisi gerekli.' using errcode = '42501';
  end if;
  if p_limit < 1 or p_limit > 100 then raise exception 'Liste sınırı geçersiz.'; end if;
  return query
    select l.id, actor.email::text, l.action, target.email::text, l.metadata, l.created_at
    from public.developer_audit_log l
    left join auth.users actor on actor.id = l.actor_id
    left join auth.users target on target.id = l.target_user_id
    order by l.created_at desc limit p_limit;
end;
$$;

revoke all on function public.developer_has_permission(text) from public, anon, authenticated;
revoke all on function public.developer_list_audit_log(integer) from public, anon;
revoke all on function public.developer_current_access() from public, anon;
revoke all on function public.developer_console_overview() from public, anon;
revoke all on function public.developer_list_users(integer,integer) from public, anon;
revoke all on function public.developer_set_user_ban(uuid,boolean) from public, anon;
revoke all on function public.developer_set_admin_role(uuid,text,text[]) from public, anon;
revoke all on function public.developer_remove_admin(uuid) from public, anon;
revoke all on function public.developer_list_reports(integer) from public, anon;
revoke all on function public.developer_update_report(uuid,text) from public, anon;

grant execute on function public.developer_list_audit_log(integer) to authenticated;
grant execute on function public.developer_current_access() to authenticated;
grant execute on function public.developer_console_overview() to authenticated;
grant execute on function public.developer_list_users(integer,integer) to authenticated;
grant execute on function public.developer_set_user_ban(uuid,boolean) to authenticated;
grant execute on function public.developer_set_admin_role(uuid,text,text[]) to authenticated;
grant execute on function public.developer_remove_admin(uuid) to authenticated;
grant execute on function public.developer_list_reports(integer) to authenticated;
grant execute on function public.developer_update_report(uuid,text) to authenticated;

-- Bootstrap the first OWNER manually after creating and email-verifying the owner's account.
-- Run this in Supabase SQL Editor after replacing the email address:
-- insert into public.developer_admins(user_id, role, permissions, is_active)
-- select id, 'OWNER', array[
--   'system.read','users.read','users.manage','admins.manage',
--   'moderation.read','moderation.manage'
-- ], true
-- from auth.users where lower(email) = lower('OWNER_EMAIL@example.com')
-- on conflict(user_id) do update set role='OWNER', permissions=excluded.permissions,
--   is_active=true, updated_at=now();
