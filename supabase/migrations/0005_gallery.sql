-- =====================================================================
-- 0005_gallery.sql — Work & Project Photo Gallery
-- =====================================================================

create table if not exists public.gallery_items (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 200),
  caption      text not null default '',
  category     text not null default 'Field Work',
  image_path   text not null,
  taken_on     date,
  status       text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists gallery_items_status_order_idx on public.gallery_items (status, sort_order);

drop trigger if exists trg_gallery_items_updated_at on public.gallery_items;
create trigger trg_gallery_items_updated_at
  before update on public.gallery_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_gallery_items_published_at on public.gallery_items;
create trigger trg_gallery_items_published_at
  before insert or update on public.gallery_items
  for each row execute function public.set_published_at();

-- ---------- RLS ----------
alter table public.gallery_items enable row level security;

revoke all on public.gallery_items from anon, authenticated;
grant select on public.gallery_items to anon, authenticated;
grant insert, update, delete on public.gallery_items to authenticated;

drop policy if exists gallery_items_public_read on public.gallery_items;
create policy gallery_items_public_read on public.gallery_items
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists gallery_items_admin_insert on public.gallery_items;
create policy gallery_items_admin_insert on public.gallery_items
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists gallery_items_admin_update on public.gallery_items;
create policy gallery_items_admin_update on public.gallery_items
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists gallery_items_admin_delete on public.gallery_items;
create policy gallery_items_admin_delete on public.gallery_items
  for delete to authenticated
  using (public.is_admin());

-- ---------- Allow reorder_items on gallery_items ----------
create or replace function public.reorder_items(p_table text, p_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if p_table not in ('experiences','projects','project_images','certificates','education',
                     'skills','skill_categories','learning_items','social_links','resumes','gallery_items') then
    raise exception 'Invalid table %', p_table using errcode = '22023';
  end if;
  execute format(
    'update public.%I t set sort_order = x.ord::int
       from unnest($1::uuid[]) with ordinality as x(id, ord)
      where t.id = x.id', p_table)
  using p_ids;
end $$;
