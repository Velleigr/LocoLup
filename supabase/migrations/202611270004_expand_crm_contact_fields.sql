alter table public.profiles
add column if not exists phone text;

grant update (phone) on public.profiles to authenticated;

alter table public.crm_contacts
  add column if not exists phone text,
  add column if not exists birth_date date,
  add column if not exists interests text[] not null default '{}',
  add column if not exists status text not null default 'active',
  add column if not exists email_confirmed_at timestamptz,
  add column if not exists phone_confirmed_at timestamptz;

alter table public.crm_contacts
add constraint crm_contacts_status_check
check (status in ('active', 'inactive', 'suspended'));

create index crm_contacts_phone_idx on public.crm_contacts (phone) where phone is not null;
create index crm_contacts_status_idx on public.crm_contacts (status);
create index crm_contacts_birth_date_idx on public.crm_contacts (birth_date) where birth_date is not null;

update public.profiles p
set phone = u.phone
from auth.users u
where p.id = u.id and p.phone is null and u.phone is not null;

create or replace function public.handle_new_crm_contact()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.crm_contacts (
    user_id,
    email,
    phone,
    display_name,
    avatar_url,
    auth_provider,
    status,
    email_confirmed_at,
    phone_confirmed_at,
    first_seen_at,
    last_sign_in_at
  ) values (
    new.id,
    coalesce(new.email, ''),
    new.phone,
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    case when new.banned_until is not null and new.banned_until > now() then 'suspended' else 'active' end,
    new.email_confirmed_at,
    new.phone_confirmed_at,
    coalesce(new.created_at, now()),
    new.last_sign_in_at
  )
  on conflict (user_id) do update set
    email = excluded.email,
    phone = coalesce(excluded.phone, public.crm_contacts.phone),
    display_name = excluded.display_name,
    avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
    auth_provider = excluded.auth_provider,
    status = excluded.status,
    email_confirmed_at = excluded.email_confirmed_at,
    phone_confirmed_at = excluded.phone_confirmed_at,
    updated_at = now();
  return new;
end;
$$;

create or replace function public.sync_crm_contact(p_count_sign_in boolean default false)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  insert into public.crm_contacts (
    user_id,
    email,
    phone,
    display_name,
    birth_date,
    interests,
    avatar_url,
    auth_provider,
    status,
    membership_status,
    lifecycle_stage,
    sign_in_count,
    email_confirmed_at,
    phone_confirmed_at,
    first_seen_at,
    last_sign_in_at,
    updated_at
  )
  select
    u.id,
    coalesce(u.email, ''),
    coalesce(p.phone, u.phone),
    coalesce(p.display_name, u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
    p.birth_date,
    coalesce(p.interests, '{}'),
    coalesce(p.avatar_url, u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
    coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
    case when u.banned_until is not null and u.banned_until > now() then 'suspended' else 'active' end,
    coalesce(m.status, 'normal'::public.membership_status),
    case when m.status = 'premium' then 'premium' else 'member' end,
    case when p_count_sign_in then 1 else 0 end,
    u.email_confirmed_at,
    u.phone_confirmed_at,
    coalesce(u.created_at, now()),
    case when p_count_sign_in then now() else u.last_sign_in_at end,
    now()
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.memberships m on m.user_id = u.id
  where u.id = v_user_id
  on conflict (user_id) do update set
    email = excluded.email,
    phone = excluded.phone,
    display_name = excluded.display_name,
    birth_date = excluded.birth_date,
    interests = excluded.interests,
    avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
    auth_provider = excluded.auth_provider,
    status = excluded.status,
    membership_status = excluded.membership_status,
    lifecycle_stage = excluded.lifecycle_stage,
    sign_in_count = public.crm_contacts.sign_in_count + case when p_count_sign_in then 1 else 0 end,
    email_confirmed_at = excluded.email_confirmed_at,
    phone_confirmed_at = excluded.phone_confirmed_at,
    last_sign_in_at = case when p_count_sign_in then now() else coalesce(public.crm_contacts.last_sign_in_at, excluded.last_sign_in_at) end,
    updated_at = now();
end;
$$;

insert into public.crm_contacts (
  user_id,
  email,
  phone,
  display_name,
  birth_date,
  interests,
  avatar_url,
  auth_provider,
  status,
  membership_status,
  lifecycle_stage,
  email_confirmed_at,
  phone_confirmed_at,
  first_seen_at,
  last_sign_in_at
)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(p.phone, u.phone),
  coalesce(p.display_name, u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
  p.birth_date,
  coalesce(p.interests, '{}'),
  coalesce(p.avatar_url, u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
  coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
  case when u.banned_until is not null and u.banned_until > now() then 'suspended' else 'active' end,
  coalesce(m.status, 'normal'::public.membership_status),
  case when m.status = 'premium' then 'premium' else 'member' end,
  u.email_confirmed_at,
  u.phone_confirmed_at,
  coalesce(u.created_at, now()),
  u.last_sign_in_at
from auth.users u
left join public.profiles p on p.id = u.id
left join public.memberships m on m.user_id = u.id
on conflict (user_id) do update set
  email = excluded.email,
  phone = excluded.phone,
  display_name = excluded.display_name,
  birth_date = excluded.birth_date,
  interests = excluded.interests,
  avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
  auth_provider = excluded.auth_provider,
  status = excluded.status,
  membership_status = excluded.membership_status,
  lifecycle_stage = excluded.lifecycle_stage,
  email_confirmed_at = excluded.email_confirmed_at,
  phone_confirmed_at = excluded.phone_confirmed_at,
  last_sign_in_at = excluded.last_sign_in_at,
  updated_at = now();
