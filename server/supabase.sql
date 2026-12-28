-- =====================================================================
-- ARENA STRIKE - Supabase server (accounts, points, shop, bans, owner panel)
-- Paste this WHOLE file in Supabase > SQL Editor > New query > Run.
-- Safe to run again (it drops and recreates the functions).
-- All important logic runs here on the server, never on the phone.
-- =====================================================================

-- ---------- tables ----------
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  username        text not null,
  username_lower  text not null unique,
  role            text not null default 'player' check (role in ('player','admin','owner')),
  ar_points       integer not null default 0 check (ar_points >= 0),
  champion_points integer not null default 0 check (champion_points >= 0),
  owned           text[] not null default '{}',
  data            jsonb not null default '{}'::jsonb,   -- harmless save data (settings, stats). Client may edit this.
  last_device     text,
  last_ip         text,
  created_at      timestamptz not null default now(),
  last_seen       timestamptz
);

create table if not exists public.bans (
  id          bigserial primary key,
  user_id     uuid references public.profiles(id) on delete set null,
  username    text,
  device_id   text,
  ip          text,
  reason      text not null default '',
  until       timestamptz,                 -- NULL = permanent
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  revoked     boolean not null default false
);
create index if not exists bans_user_idx   on public.bans(user_id)   where not revoked;
create index if not exists bans_device_idx on public.bans(device_id) where not revoked;
create index if not exists bans_ip_idx     on public.bans(ip)        where not revoked;

create table if not exists public.items (          -- shop catalog (price is decided HERE, not by the phone)
  id        text primary key,
  currency  text not null check (currency in ('ar','cp')),
  price     integer not null check (price >= 0)
);

create table if not exists public.claimed_ranks (   -- Champion Point: only the FIRST time each rank is reached
  user_id uuid references public.profiles(id) on delete cascade,
  rank    text not null,
  primary key (user_id, rank)
);

create table if not exists public.reports (
  id               bigserial primary key,
  reporter_id      uuid references public.profiles(id) on delete set null,
  target_username  text not null,
  reason           text not null default '',
  created_at       timestamptz not null default now()
);

create table if not exists public.audit_log (
  id         bigserial primary key,
  actor_id   uuid,
  action     text not null,
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- shop catalog (edit ids/prices later in Table Editor > items). Ids match the game: agent:<agentId>, skin:<skinId>
delete from public.items where id = 'agent:pulse';
insert into public.items(id, currency, price) values
  ('skin:goya_arenful', 'cp', 150),
  ('agent:pyra',        'ar', 8000),
  ('agent:aegis',       'ar', 8000),
  ('agent:orbital',     'ar', 8000),
  ('agent:pulse_recon', 'ar', 8000)
on conflict (id) do update set currency = excluded.currency, price = excluded.price;

-- ---------- security: nobody touches tables directly ----------
alter table public.profiles      enable row level security;
alter table public.bans          enable row level security;
alter table public.items         enable row level security;
alter table public.claimed_ranks enable row level security;
alter table public.reports       enable row level security;
alter table public.audit_log     enable row level security;

revoke all on public.profiles, public.bans, public.items, public.claimed_ranks, public.reports, public.audit_log from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

-- a player may READ only their own profile and may edit ONLY the harmless "data" column
grant select on public.profiles to authenticated;
grant update (data) on public.profiles to authenticated;
grant select on public.items to anon, authenticated;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists profiles_update_own_data on public.profiles;
create policy profiles_update_own_data on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists items_read on public.items;
create policy items_read on public.items for select to anon, authenticated using (true);

-- ---------- helpers ----------
create or replace function public.client_ip() returns text
language plpgsql stable as $$
declare h json;
begin
  begin
    h := current_setting('request.headers', true)::json;
  exception when others then
    return null;
  end;
  return nullif(trim(split_part(coalesce(h->>'cf-connecting-ip', h->>'x-forwarded-for', ''), ',', 1)), '');
end $$;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'owner');
$$;

create or replace function public.require_owner() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not public.is_owner() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
end $$;

create or replace function public.active_ban(p_user uuid, p_device text, p_ip text) returns public.bans
language sql stable security definer set search_path = public as $$
  select b.* from public.bans b
  where not b.revoked
    and (b.until is null or b.until > now())
    and ( (p_user is not null and b.user_id = p_user)
       or (p_device is not null and p_device <> '' and b.device_id = p_device)
       or (p_ip is not null and p_ip <> '' and b.ip = p_ip) )
  order by b.created_at desc
  limit 1;
$$;

-- ---------- player functions ----------

-- before login/sign-up: is this device / IP banned?
create or replace function public.check_ban(p_device text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare b public.bans;
begin
  b := public.active_ban(auth.uid(), p_device, public.client_ip());
  if b.id is null then return jsonb_build_object('banned', false); end if;
  return jsonb_build_object('banned', true, 'reason', b.reason, 'until', b.until);
end $$;

-- right after sign-up: create the profile (username must be unique)
create or replace function public.create_profile(p_username text, p_device text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u text := trim(p_username); b public.bans; ip text := public.client_ip();
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  if u !~ '^[A-Za-z0-9_]{3,16}$' then raise exception 'username must be 3-16 letters, numbers or _'; end if;
  b := public.active_ban(auth.uid(), p_device, ip);
  if b.id is not null then raise exception 'banned: %', coalesce(b.reason, '') using errcode = '42501'; end if;
  if exists (select 1 from public.profiles where username_lower = lower(u)) then
    raise exception 'username taken';
  end if;
  insert into public.profiles(id, username, username_lower, last_device, last_ip, last_seen)
  values (auth.uid(), u, lower(u), p_device, ip, now());
  return public.my_profile();
end $$;

-- every login / app start: remember device + IP, tell the game if the account is banned
create or replace function public.touch_profile(p_device text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare b public.bans; ip text := public.client_ip();
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  update public.profiles set last_device = coalesce(p_device, last_device), last_ip = coalesce(ip, last_ip), last_seen = now()
  where id = auth.uid();
  b := public.active_ban(auth.uid(), p_device, ip);
  if b.id is null then return jsonb_build_object('banned', false); end if;
  return jsonb_build_object('banned', true, 'reason', b.reason, 'until', b.until);
end $$;

create or replace function public.my_profile() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', p.id, 'username', p.username, 'role', p.role,
    'ar_points', p.ar_points, 'champion_points', p.champion_points,
    'owned', to_jsonb(p.owned), 'data', p.data,
    'created_at', p.created_at,
    'unlock_all', p.role in ('admin','owner'),      -- admin friend + owner get every skin and agent
    'is_owner', p.role = 'owner'
  ) from public.profiles p where p.id = auth.uid();
$$;

-- finished match: server-capped reward (max 600 AR per match, at most one match every 90 seconds)
create or replace function public.submit_match(p_ar integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare last_at timestamptz; add_ar integer := greatest(0, least(coalesce(p_ar, 0), 600));
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  select max(created_at) into last_at from public.audit_log where actor_id = auth.uid() and action = 'match';
  if last_at is not null and last_at > now() - interval '90 seconds' then
    return public.my_profile();   -- too fast, ignore silently
  end if;
  update public.profiles set ar_points = ar_points + add_ar where id = auth.uid();
  insert into public.audit_log(actor_id, action, detail) values (auth.uid(), 'match', jsonb_build_object('ar', add_ar));
  return public.my_profile();
end $$;

-- +1 Champion Point the FIRST time a rank is reached (never again for the same rank)
create or replace function public.claim_rank_cp(p_rank text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r text := lower(trim(p_rank));
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  if r not in ('copper','silver','gold','crystal','sapphire','mythic','legend','apex') then
    raise exception 'unknown rank';
  end if;
  insert into public.claimed_ranks(user_id, rank) values (auth.uid(), r) on conflict do nothing;
  if found then
    update public.profiles set champion_points = champion_points + 1 where id = auth.uid();
  end if;
  return public.my_profile();
end $$;

-- buy with the price from the catalog (the phone cannot choose the price)
create or replace function public.buy_item(p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare it public.items; pr public.profiles;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  select * into it from public.items where id = p_item;
  if it.id is null then raise exception 'unknown item'; end if;
  select * into pr from public.profiles where id = auth.uid() for update;
  if p_item = any(pr.owned) then return public.my_profile(); end if;
  if it.currency = 'ar' then
    if pr.ar_points < it.price then raise exception 'not enough AR Points'; end if;
    update public.profiles set ar_points = ar_points - it.price, owned = array_append(owned, p_item) where id = auth.uid();
  else
    if pr.champion_points < it.price then raise exception 'not enough Champion Points'; end if;
    update public.profiles set champion_points = champion_points - it.price, owned = array_append(owned, p_item) where id = auth.uid();
  end if;
  insert into public.audit_log(actor_id, action, detail) values (auth.uid(), 'buy', jsonb_build_object('item', p_item));
  return public.my_profile();
end $$;

create or replace function public.report_player(p_target text, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  insert into public.reports(reporter_id, target_username, reason)
  values (auth.uid(), left(coalesce(p_target, ''), 32), left(coalesce(p_reason, ''), 300));
end $$;

-- ---------- OWNER PANEL (only role = 'owner' can call these) ----------

create or replace function public.admin_find_user(p_query text) returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.require_owner();
  return query
    select jsonb_build_object('username', p.username, 'role', p.role, 'ar_points', p.ar_points,
           'champion_points', p.champion_points, 'owned', to_jsonb(p.owned),
           'last_device', p.last_device, 'last_ip', p.last_ip, 'last_seen', p.last_seen, 'created_at', p.created_at,
           'banned', (public.active_ban(p.id, null, null)).id is not null)
    from public.profiles p
    where p.username_lower like '%' || lower(coalesce(p_query, '')) || '%'
    order by p.username_lower limit 30;
end $$;

create or replace function public.admin_add_points(p_username text, p_ar integer, p_cp integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles;
begin
  perform public.require_owner();
  select * into t from public.profiles where username_lower = lower(p_username);
  if t.id is null then raise exception 'user not found'; end if;
  update public.profiles
     set ar_points = greatest(0, ar_points + coalesce(p_ar, 0)),
         champion_points = greatest(0, champion_points + coalesce(p_cp, 0))
   where id = t.id;
  insert into public.audit_log(actor_id, action, detail)
  values (auth.uid(), 'admin_points', jsonb_build_object('user', t.username, 'ar', p_ar, 'cp', p_cp));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.admin_grant_item(p_username text, p_item text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles;
begin
  perform public.require_owner();
  select * into t from public.profiles where username_lower = lower(p_username);
  if t.id is null then raise exception 'user not found'; end if;
  if not (p_item = any(t.owned)) then
    update public.profiles set owned = array_append(owned, p_item) where id = t.id;
  end if;
  insert into public.audit_log(actor_id, action, detail)
  values (auth.uid(), 'admin_grant', jsonb_build_object('user', t.username, 'item', p_item));
  return jsonb_build_object('ok', true);
end $$;

-- hours = NULL or 0 -> permanent. Can ban the account, its last device id and/or its last IP.
create or replace function public.admin_ban(p_username text, p_reason text, p_hours integer,
                                            p_ban_device boolean default true, p_ban_ip boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles; untl timestamptz;
begin
  perform public.require_owner();
  select * into t from public.profiles where username_lower = lower(p_username);
  if t.id is null then raise exception 'user not found'; end if;
  if t.role = 'owner' then raise exception 'cannot ban the owner'; end if;
  if p_hours is not null and p_hours > 0 then untl := now() + make_interval(hours => p_hours); end if;
  insert into public.bans(user_id, username, device_id, ip, reason, until, created_by)
  values (t.id, t.username,
          case when p_ban_device then t.last_device end,
          case when p_ban_ip then t.last_ip end,
          coalesce(p_reason, ''), untl, auth.uid());
  insert into public.audit_log(actor_id, action, detail)
  values (auth.uid(), 'admin_ban', jsonb_build_object('user', t.username, 'hours', p_hours, 'device', p_ban_device, 'ip', p_ban_ip, 'reason', p_reason));
  return jsonb_build_object('ok', true, 'until', untl);
end $$;

create or replace function public.admin_unban(p_username text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  perform public.require_owner();
  update public.bans set revoked = true
   where not revoked and (lower(username) = lower(p_username));
  get diagnostics n = row_count;
  insert into public.audit_log(actor_id, action, detail)
  values (auth.uid(), 'admin_unban', jsonb_build_object('user', p_username));
  return jsonb_build_object('ok', true, 'revoked', n);
end $$;

create or replace function public.admin_list_bans() returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.require_owner();
  return query
    select to_jsonb(b) from public.bans b
    where not b.revoked and (b.until is null or b.until > now())
    order by b.created_at desc limit 100;
end $$;

create or replace function public.admin_list_reports() returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.require_owner();
  return query select to_jsonb(r) from public.reports r order by r.created_at desc limit 100;
end $$;

create or replace function public.admin_set_role(p_username text, p_role text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform public.require_owner();
  if p_role not in ('player','admin','owner') then raise exception 'bad role'; end if;
  update public.profiles set role = p_role where username_lower = lower(p_username);
  insert into public.audit_log(actor_id, action, detail)
  values (auth.uid(), 'admin_role', jsonb_build_object('user', p_username, 'role', p_role));
  return jsonb_build_object('ok', true);
end $$;

-- ---------- FRIENDS (username only; no codes) ----------
create table if not exists public.friendships (
  user_a        uuid not null references public.profiles(id) on delete cascade,   -- always the smaller uuid
  user_b        uuid not null references public.profiles(id) on delete cascade,
  requested_by  uuid not null references public.profiles(id) on delete cascade,
  status        text not null default 'pending' check (status in ('pending','accepted')),
  created_at    timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

create or replace function public.send_friend_request(p_username text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles; a uuid; b uuid; f public.friendships;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  select * into t from public.profiles where username_lower = lower(trim(p_username));
  if t.id is null then raise exception 'user not found'; end if;
  if t.id = auth.uid() then raise exception 'you cannot add yourself'; end if;
  a := least(auth.uid(), t.id); b := greatest(auth.uid(), t.id);
  select * into f from public.friendships where user_a = a and user_b = b;
  if f.user_a is null then
    insert into public.friendships(user_a, user_b, requested_by) values (a, b, auth.uid());
    return jsonb_build_object('ok', true, 'status', 'pending');
  end if;
  if f.status = 'pending' and f.requested_by <> auth.uid() then   -- they already asked me: accept
    update public.friendships set status = 'accepted' where user_a = a and user_b = b;
    return jsonb_build_object('ok', true, 'status', 'accepted');
  end if;
  return jsonb_build_object('ok', true, 'status', f.status);
end $$;

create or replace function public.respond_friend_request(p_username text, p_accept boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles; a uuid; b uuid;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  select * into t from public.profiles where username_lower = lower(trim(p_username));
  if t.id is null then raise exception 'user not found'; end if;
  a := least(auth.uid(), t.id); b := greatest(auth.uid(), t.id);
  if p_accept then
    update public.friendships set status = 'accepted'
     where user_a = a and user_b = b and status = 'pending' and requested_by <> auth.uid();
  else
    delete from public.friendships where user_a = a and user_b = b and status = 'pending';
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.remove_friend(p_username text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare t public.profiles;
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  select * into t from public.profiles where username_lower = lower(trim(p_username));
  if t.id is null then raise exception 'user not found'; end if;
  delete from public.friendships where user_a = least(auth.uid(), t.id) and user_b = greatest(auth.uid(), t.id);
  return jsonb_build_object('ok', true);
end $$;

-- status: 'accepted' (friend), 'incoming' (they asked me), 'outgoing' (I asked them). online = seen in the last 2 minutes.
create or replace function public.list_friends() returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required' using errcode = '42501'; end if;
  return query
    select jsonb_build_object(
      'username', p.username,
      'status', case when f.status = 'accepted' then 'accepted'
                     when f.requested_by = auth.uid() then 'outgoing' else 'incoming' end,
      'online', (p.last_seen is not null and p.last_seen > now() - interval '2 minutes'),
      'last_seen', p.last_seen)
    from public.friendships f
    join public.profiles p on p.id = case when f.user_a = auth.uid() then f.user_b else f.user_a end
    where f.user_a = auth.uid() or f.user_b = auth.uid()
    order by (case when f.status = 'accepted' then 0 else 1 end), p.username_lower;
end $$;

-- ---------- who may call what ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.check_ban(text)                 to anon, authenticated;
grant execute on function public.create_profile(text, text)      to authenticated;
grant execute on function public.touch_profile(text)             to authenticated;
grant execute on function public.my_profile()                    to authenticated;
grant execute on function public.submit_match(integer)           to authenticated;
grant execute on function public.claim_rank_cp(text)             to authenticated;
grant execute on function public.buy_item(text)                  to authenticated;
grant execute on function public.report_player(text, text)       to authenticated;
grant execute on function public.admin_find_user(text)           to authenticated;
grant execute on function public.admin_add_points(text, integer, integer) to authenticated;
grant execute on function public.admin_grant_item(text, text)    to authenticated;
grant execute on function public.admin_ban(text, text, integer, boolean, boolean) to authenticated;
grant execute on function public.admin_unban(text)               to authenticated;
grant execute on function public.admin_list_bans()               to authenticated;
grant execute on function public.admin_list_reports()            to authenticated;
grant execute on function public.admin_set_role(text, text)      to authenticated;
grant execute on function public.send_friend_request(text)          to authenticated;
grant execute on function public.respond_friend_request(text, boolean) to authenticated;
grant execute on function public.remove_friend(text)               to authenticated;
grant execute on function public.list_friends()                    to authenticated;
-- (helper functions client_ip / is_owner / require_owner / active_ban are internal; they stay locked.)

-- =====================================================================
-- AFTER you create your own account in the game, run this ONE line once,
-- with YOUR username, to become the owner (the only person with the panel):
--   update public.profiles set role = 'owner' where username_lower = 'YOUR_USERNAME_IN_LOWERCASE';
-- And for your friend (all skins/agents, no panel):
--   update public.profiles set role = 'admin' where username_lower = 'FRIEND_USERNAME_IN_LOWERCASE';
-- =====================================================================

-- make Supabase see the new functions immediately
notify pgrst, 'reload schema';
