insert into public.profiles (
  id,
  display_name,
  phone,
  avatar_url,
  created_at,
  updated_at
)
select
  u.id,
  coalesce(u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
  u.phone,
  coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
  coalesce(u.created_at, now()),
  now()
from auth.users u
on conflict (id) do update set
  display_name = case when public.profiles.display_name = '' then excluded.display_name else public.profiles.display_name end,
  phone = coalesce(public.profiles.phone, excluded.phone),
  avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
  updated_at = now();

insert into public.memberships (
  user_id,
  status,
  created_at,
  updated_at
)
select
  u.id,
  'normal'::public.membership_status,
  coalesce(u.created_at, now()),
  now()
from auth.users u
on conflict (user_id) do nothing;

grant select, insert, update, delete on public.profiles to service_role;
grant select, insert, update, delete on public.memberships to service_role;
grant select, insert, update, delete on public.crm_contacts to service_role;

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
  u.email_confirmed_at,
  u.phone_confirmed_at,
  coalesce(u.created_at, now()),
  u.last_sign_in_at,
  now()
from auth.users u
join public.profiles p on p.id = u.id
join public.memberships m on m.user_id = u.id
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
