-- Jalankan di Supabase Dashboard > SQL Editor.
-- Pastikan Authentication > Providers > Email > "Confirm email" dimatikan.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  avatar_url text,
  created_at timestamptz default now()
);
create table public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles on delete cascade default auth.uid(),
  title text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  all_day boolean not null default false,
  color text not null default '#0F766E',
  location text default '',
  description text default '',
  created_at timestamptz default now(),
  check (end_at >= start_at)
);
create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references public.profiles default auth.uid(),
  created_at timestamptz default now()
);
create table public.group_members (
  group_id uuid references public.groups on delete cascade,
  user_id uuid references public.profiles on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  invited_by uuid references public.profiles,
  created_at timestamptz default now(),
  primary key (group_id, user_id)
);

-- Helper (security definer supaya policy tidak rekursif)
create function public.is_member(g uuid) returns boolean language sql security definer stable set search_path = public as
$$ select exists (select 1 from group_members where group_id = g and user_id = auth.uid()) $$;
create function public.is_accepted(g uuid) returns boolean language sql security definer stable set search_path = public as
$$ select exists (select 1 from group_members where group_id = g and user_id = auth.uid() and status = 'accepted') $$;
create function public.shares_group(u uuid) returns boolean language sql security definer stable set search_path = public as
$$ select exists (select 1 from group_members a join group_members b on a.group_id = b.group_id
   where a.user_id = auth.uid() and a.status = 'accepted' and b.user_id = u and b.status = 'accepted') $$;

-- Profil otomatis saat daftar
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin insert into profiles (id, username) values (new.id, lower(new.raw_user_meta_data->>'username')); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- RPC
create function public.create_group(p_name text, p_invitees uuid[]) returns uuid language plpgsql security definer set search_path = public as $$
declare gid uuid;
begin
  if auth.uid() is null then raise exception 'Belum masuk'; end if;
  insert into groups (name, created_by) values (trim(p_name), auth.uid()) returning id into gid;
  insert into group_members values (gid, auth.uid(), 'accepted', auth.uid());
  insert into group_members (group_id, user_id, status, invited_by)
    select gid, u, 'pending', auth.uid() from unnest(p_invitees) u where u <> auth.uid() on conflict do nothing;
  return gid;
end $$;
create function public.invite_member(p_group uuid, p_user uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_accepted(p_group) then raise exception 'Kamu bukan anggota grup ini'; end if;
  insert into group_members (group_id, user_id, status, invited_by) values (p_group, p_user, 'pending', auth.uid()) on conflict do nothing;
end $$;
create function public.respond_invite(p_group uuid, p_accept boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if p_accept then
    update group_members set status = 'accepted' where group_id = p_group and user_id = auth.uid() and status = 'pending';
  else
    delete from group_members where group_id = p_group and user_id = auth.uid() and status = 'pending';
  end if;
end $$;
-- Login pakai username: cari email internalnya
create function public.email_for_username(u text) returns text language sql security definer stable set search_path = public as
$$ select au.email::text from auth.users au join profiles p on p.id = au.id where p.username = lower(u) $$;
grant execute on function public.email_for_username(text) to anon, authenticated;

-- RLS
alter table profiles enable row level security;
alter table events enable row level security;
alter table groups enable row level security;
alter table group_members enable row level security;

create policy "profil terbaca" on profiles for select to authenticated using (true);
create policy "ubah profil sendiri" on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "lihat jadwal sendiri dan anggota grup" on events for select to authenticated using (owner_id = auth.uid() or shares_group(owner_id));
create policy "tambah jadwal sendiri" on events for insert to authenticated with check (owner_id = auth.uid());
create policy "ubah jadwal sendiri" on events for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "hapus jadwal sendiri" on events for delete to authenticated using (owner_id = auth.uid());

create policy "lihat grup" on groups for select to authenticated using (is_member(id));
create policy "lihat anggota" on group_members for select to authenticated using (user_id = auth.uid() or is_accepted(group_id));

-- Realtime
alter publication supabase_realtime add table events, group_members;

-- Storage foto profil
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;
create policy "avatar terbaca" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatar upload sendiri" on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatar ganti sendiri" on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
