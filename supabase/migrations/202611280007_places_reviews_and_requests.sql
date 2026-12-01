begin;

create table if not exists public.journey_places (
  slug text primary key,
  kind text not null check (kind in ('destination','village'))
);
insert into public.journey_places(slug,kind) values
('thap-nghinh-phong','destination'),('thap-nhan','destination'),
('dan-thung','village'),('chieu-coi','village'),('banh-trang','village'),
('nuoc-mam','village'),('lang-chai','village'),('ruou-quan-de','village'),('choi','village')
on conflict(slug) do nothing;
alter table public.journey_places enable row level security;
create policy "Public place catalog" on public.journey_places for select using(true);
grant select on public.journey_places to anon, authenticated;

create table if not exists public.place_reviews (
  id uuid primary key default gen_random_uuid(),
  place_slug text not null references public.journey_places(slug),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(btrim(body)) between 10 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id,place_slug)
);
create index if not exists place_reviews_place_date on public.place_reviews(place_slug,created_at desc);
alter table public.place_reviews enable row level security;
create policy "Read public reviews" on public.place_reviews for select using(true);
create policy "Create own review" on public.place_reviews for insert to authenticated with check(auth.uid()=user_id);
create policy "Update own review" on public.place_reviews for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
revoke all on public.place_reviews from anon, authenticated;
grant select(id,place_slug,display_name,rating,body,created_at,updated_at) on public.place_reviews to anon;
grant select on public.place_reviews to authenticated;
grant insert(user_id,place_slug,display_name,rating,body), update(user_id,place_slug,display_name,rating,body) on public.place_reviews to authenticated;

create or replace function public.prepare_place_review() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.user_id <> auth.uid() then raise exception 'Authentication required'; end if;
  if tg_op='UPDATE' and (new.user_id<>old.user_id or new.place_slug<>old.place_slug) then raise exception 'Review identity cannot change'; end if;
  select coalesce(nullif(p.display_name,''),'Người khám phá') into new.display_name from public.profiles p where p.id=auth.uid();
  new.display_name:=coalesce(new.display_name,'Người khám phá');
  new.updated_at:=now();
  return new;
end;
$$;
revoke all on function public.prepare_place_review() from public,anon,authenticated;
create trigger prepare_place_review before insert or update on public.place_reviews for each row execute function public.prepare_place_review();

create table if not exists public.experience_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  place_slug text not null references public.journey_places(slug),
  full_name text not null check(char_length(btrim(full_name)) between 2 and 100),
  email text not null check(char_length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  phone text not null check(phone ~ '^\+?[0-9]{8,15}$'),
  guests smallint not null check(guests between 1 and 50),
  start_date date not null,
  end_date date not null check(end_date >= start_date),
  note text not null default '' check(char_length(note)<=2000),
  status text not null default 'pending' check(status in ('pending','contacted','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists experience_requests_user_date on public.experience_requests(user_id,created_at desc);
alter table public.experience_requests enable row level security;
create policy "Read own requests" on public.experience_requests for select to authenticated using(auth.uid()=user_id);
create policy "Submit own request" on public.experience_requests for insert to authenticated with check(auth.uid()=user_id and status='pending');
revoke all on public.experience_requests from anon,authenticated;
grant select on public.experience_requests to authenticated;
grant insert(user_id,place_slug,full_name,email,phone,guests,start_date,end_date,note) on public.experience_requests to authenticated;

create or replace function public.prepare_experience_request() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.user_id<>auth.uid() then raise exception 'Authentication required'; end if;
  if new.start_date < (now() at time zone 'Asia/Ho_Chi_Minh')::date then raise exception 'Start date is in the past'; end if;
  if not exists(select 1 from public.journey_places where slug=new.place_slug and kind='village') then raise exception 'Village required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text,0));
  if exists(select 1 from public.experience_requests where user_id=new.user_id and created_at>now()-interval '1 minute') then raise exception 'Please wait before sending another request'; end if;
  return new;
end;
$$;
revoke all on function public.prepare_experience_request() from public,anon,authenticated;
create trigger prepare_experience_request before insert on public.experience_requests for each row execute function public.prepare_experience_request();
grant all on public.journey_places,public.place_reviews,public.experience_requests to service_role;
commit;
