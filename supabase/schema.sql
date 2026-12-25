-- Lug'at — Supabase sxemasi
-- Supabase Dashboard → SQL Editor → New query → shu faylni to'liq qo'yib, "Run" bosing.
-- Qayta ishga tushirish xavfsiz (mavjud narsalar qayta yaratiladi, ma'lumot o'chmaydi).

-- 1) Profillar jadvali: har bir foydalanuvchining ismi va o'yin natijalari (data)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  name text not null default '',
  color text not null default '#e2d4fa',
  data jsonb not null default '{}'::jsonb,
  blocked boolean not null default false,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- 2) Joriy foydalanuvchi adminmi?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- 3) Ro'yxatdan o'tganda profil avtomatik yaratiladi.
--    Admin hisobi: yursinaliyev@lugat-admin.app (ilovadagi admin kirishi shu emaildan foydalanadi)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, color, is_admin)
  values (
    new.id,
    new.email,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'color', ''), '#e2d4fa'),
    lower(new.email) = 'yursinaliyev@lugat-admin.app'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) Oddiy foydalanuvchi o'zini adminga aylantira yoki blokdan chiqara olmasin
create or replace function public.protect_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    new.blocked := old.blocked;
    new.is_admin := old.is_admin;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile
  before update on public.profiles
  for each row execute function public.protect_profile();

-- 5) Kirish qoidalari (RLS)
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles
  for insert with check (id = auth.uid() and is_admin = false and blocked = false);

-- Bloklangan foydalanuvchi o'z ma'lumotini o'zgartira olmaydi; admin hammasini o'zgartira oladi
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles
  for update using ((id = auth.uid() and not blocked) or public.is_admin());

-- 6) O'z hisobini butunlay o'chirish
create or replace function public.delete_me()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- 7) Admin: foydalanuvchini butunlay o'chirish
create or replace function public.admin_delete_user(uid uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'not admin';
  end if;
  if uid = auth.uid() then
    raise exception 'cannot delete yourself';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_me() from public, anon;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.delete_me() to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.is_admin() to authenticated;

-- 8) Nik bandligini tekshirish (kirish va ro'yxatdan o'tish ekrani uchun; faqat true/false qaytaradi)
create or replace function public.nick_exists(n text)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (select 1 from auth.users where lower(email) = lower(n));
$$;

grant execute on function public.nick_exists(text) to anon, authenticated;

-- 9) Jadvalga ruxsatlar (GRANT). Yangi Supabase loyihalarida SQL bilan yaratilgan jadvalga
--    ruxsat avtomatik berilmaydi — bo'lmasa "permission denied for table profiles" xatosi chiqadi.
--    Kim qaysi qatorni ko'ra/o'zgartira olishini baribir yuqoridagi RLS qoidalari belgilaydi.
grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
revoke all on table public.profiles from anon;
