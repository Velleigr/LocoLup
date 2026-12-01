create table public.crm_contacts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '',
  avatar_url text,
  auth_provider text not null default 'email',
  membership_status public.membership_status not null default 'normal',
  lifecycle_stage text not null default 'member' check (lifecycle_stage in ('member', 'premium')),
  sign_in_count integer not null default 0 check (sign_in_count >= 0),
  first_seen_at timestamptz not null default now(),
  last_sign_in_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.crm_contacts enable row level security;
revoke all on public.crm_contacts from anon, authenticated;

create index crm_contacts_email_idx on public.crm_contacts (lower(email));
create index crm_contacts_membership_idx on public.crm_contacts (membership_status);
create index crm_contacts_last_sign_in_idx on public.crm_contacts (last_sign_in_at desc nulls last);

create or replace function public.handle_new_crm_contact()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.crm_contacts (
    user_id,
    email,
    display_name,
    avatar_url,
    auth_provider,
    first_seen_at,
    last_sign_in_at
  ) values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    coalesce(new.created_at, now()),
    new.last_sign_in_at
  )
  on conflict (user_id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
    auth_provider = excluded.auth_provider,
    updated_at = now();
  return new;
end;
$$;

create trigger on_auth_user_created_for_crm
after insert on auth.users
for each row execute procedure public.handle_new_crm_contact();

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
    display_name,
    avatar_url,
    auth_provider,
    membership_status,
    lifecycle_stage,
    sign_in_count,
    first_seen_at,
    last_sign_in_at,
    updated_at
  )
  select
    u.id,
    coalesce(u.email, ''),
    coalesce(p.display_name, u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
    coalesce(p.avatar_url, u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
    coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
    coalesce(m.status, 'normal'::public.membership_status),
    case when m.status = 'premium' then 'premium' else 'member' end,
    case when p_count_sign_in then 1 else 0 end,
    coalesce(u.created_at, now()),
    case when p_count_sign_in then now() else u.last_sign_in_at end,
    now()
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.memberships m on m.user_id = u.id
  where u.id = v_user_id
  on conflict (user_id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
    auth_provider = excluded.auth_provider,
    membership_status = excluded.membership_status,
    lifecycle_stage = excluded.lifecycle_stage,
    sign_in_count = public.crm_contacts.sign_in_count + case when p_count_sign_in then 1 else 0 end,
    last_sign_in_at = case when p_count_sign_in then now() else coalesce(public.crm_contacts.last_sign_in_at, excluded.last_sign_in_at) end,
    updated_at = now();
end;
$$;

revoke all on function public.sync_crm_contact(boolean) from public, anon;
grant execute on function public.sync_crm_contact(boolean) to authenticated;

insert into public.crm_contacts (
  user_id,
  email,
  display_name,
  avatar_url,
  auth_provider,
  membership_status,
  lifecycle_stage,
  first_seen_at,
  last_sign_in_at
)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(p.display_name, u.raw_user_meta_data ->> 'display_name', u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''),
  coalesce(p.avatar_url, u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
  coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
  coalesce(m.status, 'normal'::public.membership_status),
  case when m.status = 'premium' then 'premium' else 'member' end,
  coalesce(u.created_at, now()),
  u.last_sign_in_at
from auth.users u
left join public.profiles p on p.id = u.id
left join public.memberships m on m.user_id = u.id
on conflict (user_id) do update set
  email = excluded.email,
  display_name = excluded.display_name,
  avatar_url = coalesce(excluded.avatar_url, public.crm_contacts.avatar_url),
  auth_provider = excluded.auth_provider,
  membership_status = excluded.membership_status,
  lifecycle_stage = excluded.lifecycle_stage,
  last_sign_in_at = excluded.last_sign_in_at,
  updated_at = now();
