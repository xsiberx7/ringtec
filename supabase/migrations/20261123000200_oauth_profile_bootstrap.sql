-- OAuth profile bootstrap: derive a safe username/display name for provider signups.
-- Apply after 20261123000100_secure_learning_chat.sql.
create or replace function public.create_chat_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  raw_username text := lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(coalesce(new.email,''),'@',1)));
  safe_username text;
  safe_display_name text := trim(coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email,''),'@',1)));
  suffix text;
begin
  raw_username := regexp_replace(raw_username, '[^a-z0-9_]', '_', 'g');
  raw_username := regexp_replace(raw_username, '_+', '_', 'g');
  raw_username := trim(both '_' from raw_username);
  if length(raw_username) < 3 then raw_username := 'user'; end if;
  raw_username := left(raw_username, 19);
  if length(safe_display_name) < 2 then safe_display_name := 'BURTEKS Kullanıcı'; end if;
  safe_display_name := left(safe_display_name, 40);

  safe_username := raw_username;
  if exists (select 1 from public.profiles p where p.username = safe_username) then
    suffix := substr(replace(new.id::text, '-', ''), 1, 5);
    safe_username := left(raw_username, 18) || '_' || suffix;
  end if;
  if safe_username !~ '^[a-z0-9_]{3,24}$' then
    safe_username := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  end if;

  insert into public.profiles(id, username, display_name)
  values (new.id, safe_username, safe_display_name);
  return new;
end;
$$;
