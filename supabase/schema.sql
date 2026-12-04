-- OliveBio 현황 공유 · 자유 소개 · 메인 문구
-- Supabase 대시보드 > SQL Editor 에 통째로 붙여 넣고 Run (한 번만)

-- ---------- 테이블 ----------
create table if not exists public.members (
  id         uuid primary key references auth.users(id) on delete cascade,
  slug       text unique not null,
  name       text not null,
  intro      text not null default '' check (char_length(intro) <= 1500),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  author     uuid not null default auth.uid() references public.members(id) on delete cascade,
  tag        text not null check (tag in ('진행','이슈','회의','성과')),
  title      text not null check (char_length(title) between 1 and 80),
  body       text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create table if not exists public.site (
  id         int primary key default 1 check (id = 1),
  project    text not null check (char_length(project) between 1 and 40),
  updated_by uuid references public.members(id),
  updated_at timestamptz not null default now()
);
insert into public.site (id, project) values (1, '숨길') on conflict do nothing;

-- 로그인한 사람이 팀원 명단에 있는지
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.members where id = auth.uid())
$$;

-- ---------- 권한 (RLS) ----------
alter table public.members enable row level security;
alter table public.posts   enable row level security;
alter table public.site    enable row level security;

-- members: 이름·소개는 누구나 읽기, 본인 소개만 수정 (이름/slug 변경 불가)
drop policy if exists "members readable" on public.members;
create policy "members readable" on public.members for select using (true);
drop policy if exists "own intro" on public.members;
create policy "own intro" on public.members for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.members from anon, authenticated;
grant update (intro, updated_at) on public.members to authenticated;

-- posts: 팀원만 읽기/쓰기, 본인 글만 삭제. 외부인은 아무것도 못 봄
revoke all on public.posts from anon;
drop policy if exists "members read posts" on public.posts;
create policy "members read posts" on public.posts for select to authenticated using (public.is_member());
drop policy if exists "members write posts" on public.posts;
create policy "members write posts" on public.posts for insert to authenticated
  with check (public.is_member() and author = auth.uid());
drop policy if exists "delete own posts" on public.posts;
create policy "delete own posts" on public.posts for delete to authenticated using (author = auth.uid());

-- site: 메인 문구는 누구나 읽기, 팀원만 수정
drop policy if exists "site readable" on public.site;
create policy "site readable" on public.site for select using (true);
drop policy if exists "members update site" on public.site;
create policy "members update site" on public.site for update to authenticated
  using (public.is_member()) with check (public.is_member());
revoke insert, update, delete on public.site from anon;
revoke insert, delete on public.site from authenticated;


-- =====================================================================
-- [2단계] Authentication > Users > "Add user" 로 3명을 만든 뒤 아래를 실행
--   이메일: 아래 3개 그대로 (실제 메일 아님, "Auto Confirm User" 체크)
--   비밀번호: 각자의 비밀 키 (20자 이상 무작위 권장)
-- =====================================================================
-- insert into public.members (id, slug, name)
-- select u.id, v.slug, v.name
-- from auth.users u
-- join (values
--   ('junhyeok@olivebio.team', 'junhyeok', '김준혁'),
--   ('sangmin@olivebio.team',  'sangmin',  '임상민'),
--   ('seongwon@olivebio.team', 'seongwon', '박성원')
-- ) as v(email, slug, name) on u.email = v.email
-- on conflict (id) do nothing;
