-- =====================================================================
-- 0003_storage.sql — Storage buckets & policies
--   media      : PUBLIC bucket for images (JPG/PNG/WebP, max 10 MB)
--   documents  : PRIVATE bucket for PDFs (CVs, certificate PDFs, max 20 MB)
--                Anonymous visitors can only obtain a signed URL for a
--                document that is attached to PUBLISHED content.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media',     'media',     true,  10485760, array['image/jpeg','image/png','image/webp']),
  ('documents', 'documents', false, 20971520, array['application/pdf'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------- media bucket ----------
drop policy if exists "media: public read" on storage.objects;
create policy "media: public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "media: admin insert" on storage.objects;
create policy "media: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: admin update" on storage.objects;
create policy "media: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media: admin delete" on storage.objects;
create policy "media: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------- documents bucket ----------
-- Helper: is this object attached to published content?
create or replace function public.is_public_document(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.resumes r where r.file_path = p_path and r.status = 'published')
      or exists (select 1 from public.certificates c where c.pdf_path = p_path and c.status = 'published');
$$;
revoke all on function public.is_public_document(text) from public;
grant execute on function public.is_public_document(text) to anon, authenticated;

drop policy if exists "documents: read published or admin" on storage.objects;
create policy "documents: read published or admin" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'documents' and (public.is_admin() or public.is_public_document(name)));

drop policy if exists "documents: admin insert" on storage.objects;
create policy "documents: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'documents' and public.is_admin());

drop policy if exists "documents: admin update" on storage.objects;
create policy "documents: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'documents' and public.is_admin())
  with check (bucket_id = 'documents' and public.is_admin());

drop policy if exists "documents: admin delete" on storage.objects;
create policy "documents: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'documents' and public.is_admin());
