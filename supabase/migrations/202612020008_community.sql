begin;

-- ========== BẢNG ==========
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  caption text not null default '' check (char_length(caption) <= 2000),
  image_url text check (image_url is null or char_length(image_url) <= 2048),
  created_at timestamptz not null default now()
);
create index if not exists community_posts_date on public.community_posts(created_at desc);

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists community_comments_post_date on public.community_comments(post_id, created_at asc);

create table if not exists public.community_likes (
  post_id uuid not null references public.community_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
create index if not exists community_likes_post on public.community_likes(post_id);

-- ========== RLS ==========
alter table public.community_posts enable row level security;
alter table public.community_comments enable row level security;
alter table public.community_likes enable row level security;

drop policy if exists "Read posts" on public.community_posts;
create policy "Read posts" on public.community_posts for select using (true);
drop policy if exists "Create own post" on public.community_posts;
create policy "Create own post" on public.community_posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Delete own post" on public.community_posts;
create policy "Delete own post" on public.community_posts for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Read comments" on public.community_comments;
create policy "Read comments" on public.community_comments for select using (true);
drop policy if exists "Create own comment" on public.community_comments;
create policy "Create own comment" on public.community_comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Delete own comment" on public.community_comments;
create policy "Delete own comment" on public.community_comments for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Read likes" on public.community_likes;
create policy "Read likes" on public.community_likes for select using (true);
drop policy if exists "Like own" on public.community_likes;
create policy "Like own" on public.community_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Unlike own" on public.community_likes;
create policy "Unlike own" on public.community_likes for delete to authenticated using (auth.uid() = user_id);

-- ========== GRANTS ==========
revoke all on public.community_posts, public.community_comments, public.community_likes from anon, authenticated;
grant select on public.community_posts, public.community_comments, public.community_likes to anon, authenticated;
grant insert(user_id, caption, image_url) on public.community_posts to authenticated;
grant delete on public.community_posts to authenticated;
grant insert(post_id, user_id, body) on public.community_comments to authenticated;
grant delete on public.community_comments to authenticated;
grant insert(post_id, user_id) on public.community_likes to authenticated;
grant delete on public.community_likes to authenticated;

-- ========== TRIGGERS: tự gán author_name từ hồ sơ, chặn giả mạo + spam ==========
create or replace function public.prepare_community_post() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.user_id <> auth.uid() then raise exception 'Authentication required'; end if;
  select coalesce(nullif(btrim(p.display_name), ''), 'Người khám phá') into new.author_name
    from public.profiles p where p.id = auth.uid();
  new.author_name := coalesce(new.author_name, 'Người khám phá');
  if char_length(btrim(new.caption)) = 0 and new.image_url is null then
    raise exception 'Bài viết cần nội dung hoặc ảnh';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 1));
  if exists (select 1 from public.community_posts where user_id = new.user_id and created_at > now() - interval '10 seconds') then
    raise exception 'Bạn đăng hơi nhanh, thử lại sau giây lát';
  end if;
  return new;
end;
$$;
revoke all on function public.prepare_community_post() from public, anon, authenticated;
drop trigger if exists prepare_community_post on public.community_posts;
create trigger prepare_community_post before insert on public.community_posts for each row execute function public.prepare_community_post();

create or replace function public.prepare_community_comment() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.user_id <> auth.uid() then raise exception 'Authentication required'; end if;
  select coalesce(nullif(btrim(p.display_name), ''), 'Người khám phá') into new.author_name
    from public.profiles p where p.id = auth.uid();
  new.author_name := coalesce(new.author_name, 'Người khám phá');
  return new;
end;
$$;
revoke all on function public.prepare_community_comment() from public, anon, authenticated;
drop trigger if exists prepare_community_comment on public.community_comments;
create trigger prepare_community_comment before insert on public.community_comments for each row execute function public.prepare_community_comment();

grant all on public.community_posts, public.community_comments, public.community_likes to service_role;

-- ========== STORAGE: bucket ảnh bài viết ==========
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('community', 'community', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view community images" on storage.objects;
create policy "Public can view community images"
on storage.objects for select using (bucket_id = 'community');

drop policy if exists "Users upload own community image" on storage.objects;
create policy "Users upload own community image"
on storage.objects for insert to authenticated
with check (bucket_id = 'community' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users delete own community image" on storage.objects;
create policy "Users delete own community image"
on storage.objects for delete to authenticated
using (bucket_id = 'community' and owner_id = (select auth.uid()::text));

commit;
