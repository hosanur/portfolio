-- =====================================================================
-- 0004_functions.sql — Server-side RPC functions & admin views
-- =====================================================================

-- ---------------------------------------------------------------------
-- Contact form: server-side validation + spam protection
--   * honeypot field (bots fill hidden inputs) → silently accepted, not stored
--   * minimum time-to-submit
--   * length / format validation
--   * link-count limit
--   * rate limiting per IP hash and per email, plus a global flood guard
-- Anonymous users have NO insert privilege on contact_messages;
-- this function is the only way to create a message.
-- ---------------------------------------------------------------------
create or replace function public.submit_contact_message(
  p_name       text,
  p_email      text,
  p_subject    text,
  p_message    text,
  p_honeypot   text default '',
  p_elapsed_ms integer default 0
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_headers json;
  v_ip      text;
  v_hash    text;
  v_ua      text;
  v_recent  integer;
  v_links   integer;
begin
  -- Honeypot: pretend success, store nothing.
  if coalesce(btrim(p_honeypot), '') <> '' then
    return json_build_object('ok', true);
  end if;

  if p_elapsed_ms is null or p_elapsed_ms < 3000 then
    raise exception 'Please take a moment to complete the form before sending.' using errcode = 'P0001';
  end if;

  p_name    := btrim(coalesce(p_name, ''));
  p_email   := lower(btrim(coalesce(p_email, '')));
  p_subject := btrim(coalesce(p_subject, ''));
  p_message := btrim(coalesce(p_message, ''));

  if char_length(p_name) < 2 or char_length(p_name) > 120 then
    raise exception 'Please enter your name (2–120 characters).' using errcode = 'P0001';
  end if;
  if char_length(p_email) > 254 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
    raise exception 'Please enter a valid email address.' using errcode = 'P0001';
  end if;
  if char_length(p_subject) > 160 then
    raise exception 'Subject must be 160 characters or fewer.' using errcode = 'P0001';
  end if;
  if char_length(p_message) < 10 or char_length(p_message) > 5000 then
    raise exception 'Message must be between 10 and 5000 characters.' using errcode = 'P0001';
  end if;

  select count(*) into v_links from regexp_matches(p_message, 'https?://', 'g');
  if v_links > 3 then
    raise exception 'Your message contains too many links.' using errcode = 'P0001';
  end if;

  begin
    v_headers := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    v_headers := null;
  end;
  v_ip := nullif(btrim(split_part(coalesce(v_headers->>'x-forwarded-for', v_headers->>'x-real-ip', ''), ',', 1)), '');
  v_ua := left(coalesce(v_headers->>'user-agent', ''), 300);
  v_hash := case when v_ip is null then null else md5(v_ip || ':hjj-portfolio') end;

  select count(*) into v_recent
  from public.contact_messages m
  where m.created_at > now() - interval '15 minutes'
    and ((v_hash is not null and m.ip_hash = v_hash) or m.email = p_email);
  if v_recent >= 3 then
    raise exception 'Too many messages in a short time. Please try again later.' using errcode = 'P0001';
  end if;

  select count(*) into v_recent from public.contact_messages m where m.created_at > now() - interval '1 minute';
  if v_recent >= 20 then
    raise exception 'The contact form is temporarily busy. Please try again shortly.' using errcode = 'P0001';
  end if;

  insert into public.contact_messages (name, email, subject, message, ip_hash, user_agent)
  values (p_name, p_email, p_subject, p_message, v_hash, v_ua);

  return json_build_object('ok', true);
end $$;

revoke all on function public.submit_contact_message(text, text, text, text, text, integer) from public;
grant execute on function public.submit_contact_message(text, text, text, text, text, integer) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Reorder rows of a content table atomically (admin only).
-- ---------------------------------------------------------------------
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
                     'skills','skill_categories','learning_items','social_links','resumes') then
    raise exception 'Invalid table %', p_table using errcode = '22023';
  end if;
  execute format(
    'update public.%I t set sort_order = x.ord::int
       from unnest($1::uuid[]) with ordinality as x(id, ord)
      where t.id = x.id', p_table)
  using p_ids;
end $$;

revoke all on function public.reorder_items(text, uuid[]) from public;
grant execute on function public.reorder_items(text, uuid[]) to authenticated;

-- ---------------------------------------------------------------------
-- Publish one CV and unpublish every other CV (admin only).
-- The public "Download CV" button always uses the published CV.
-- ---------------------------------------------------------------------
create or replace function public.publish_resume(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if not exists (select 1 from public.resumes where id = p_id) then
    raise exception 'CV not found' using errcode = 'P0002';
  end if;
  update public.resumes set status = 'unpublished' where id <> p_id and status = 'published';
  update public.resumes set status = 'published' where id = p_id;
end $$;

revoke all on function public.publish_resume(uuid) from public;
grant execute on function public.publish_resume(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Media references: where is a file used?
-- ---------------------------------------------------------------------
create or replace view public.media_references
with (security_invoker = true) as
  select 'media'::text as bucket, photo_path as path, 'Profile photo'::text as source, 'profile'::text as entity, null::uuid as entity_id, full_name as label from public.profile where photo_path is not null
  union all select 'media', og_image_path, 'Open Graph image', 'site_settings', null, 'Site settings' from public.site_settings where og_image_path is not null
  union all select 'media', favicon_path, 'Favicon', 'site_settings', null, 'Site settings' from public.site_settings where favicon_path is not null
  union all select 'media', logo_path, 'Company logo', 'experiences', id, company from public.experiences where logo_path is not null
  union all select 'media', cover_path, 'Project cover', 'projects', id, title from public.projects where cover_path is not null
  union all select 'media', pi.path, 'Project gallery', 'project_images', pi.id, p.title from public.project_images pi join public.projects p on p.id = pi.project_id
  union all select 'media', image_path, 'Certificate image', 'certificates', id, name from public.certificates where image_path is not null
  union all select 'documents', pdf_path, 'Certificate PDF', 'certificates', id, name from public.certificates where pdf_path is not null
  union all select 'documents', file_path, 'CV / Resume', 'resumes', id, title from public.resumes;

grant select on public.media_references to authenticated;

-- Replace every reference to (bucket, old_path) with new_path (admin only).
create or replace function public.replace_media_references(p_bucket text, p_old text, p_new text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer := 0; c integer;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if p_bucket = 'media' then
    update public.profile        set photo_path    = p_new where photo_path    = p_old; get diagnostics c = row_count; n := n + c;
    update public.site_settings  set og_image_path = p_new where og_image_path = p_old; get diagnostics c = row_count; n := n + c;
    update public.site_settings  set favicon_path  = p_new where favicon_path  = p_old; get diagnostics c = row_count; n := n + c;
    update public.experiences    set logo_path     = p_new where logo_path     = p_old; get diagnostics c = row_count; n := n + c;
    update public.projects       set cover_path    = p_new where cover_path    = p_old; get diagnostics c = row_count; n := n + c;
    update public.project_images set path          = p_new where path          = p_old; get diagnostics c = row_count; n := n + c;
    update public.certificates   set image_path    = p_new where image_path    = p_old; get diagnostics c = row_count; n := n + c;
  elsif p_bucket = 'documents' then
    update public.certificates   set pdf_path      = p_new where pdf_path      = p_old; get diagnostics c = row_count; n := n + c;
    update public.resumes        set file_path     = p_new where file_path     = p_old; get diagnostics c = row_count; n := n + c;
  else
    raise exception 'Invalid bucket' using errcode = '22023';
  end if;
  return n;
end $$;

revoke all on function public.replace_media_references(text, text, text) from public;
grant execute on function public.replace_media_references(text, text, text) to authenticated;

-- Remove every reference to (bucket, path) so deleting a file never leaves a broken link (admin only).
-- Gallery rows and CV rows that point at the file are deleted; other columns are set to NULL.
create or replace function public.clear_media_references(p_bucket text, p_path text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare n integer := 0; c integer;
begin
  if not public.is_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if p_bucket = 'media' then
    update public.profile        set photo_path    = null where photo_path    = p_path; get diagnostics c = row_count; n := n + c;
    update public.site_settings  set og_image_path = null where og_image_path = p_path; get diagnostics c = row_count; n := n + c;
    update public.site_settings  set favicon_path  = null where favicon_path  = p_path; get diagnostics c = row_count; n := n + c;
    update public.experiences    set logo_path     = null where logo_path     = p_path; get diagnostics c = row_count; n := n + c;
    update public.projects       set cover_path    = null where cover_path    = p_path; get diagnostics c = row_count; n := n + c;
    delete from public.project_images where path = p_path;                               get diagnostics c = row_count; n := n + c;
    update public.certificates   set image_path    = null where image_path    = p_path; get diagnostics c = row_count; n := n + c;
  elsif p_bucket = 'documents' then
    update public.certificates   set pdf_path      = null where pdf_path      = p_path; get diagnostics c = row_count; n := n + c;
    delete from public.resumes where file_path = p_path;                                 get diagnostics c = row_count; n := n + c;
  else
    raise exception 'Invalid bucket' using errcode = '22023';
  end if;
  return n;
end $$;

revoke all on function public.clear_media_references(text, text) from public;
grant execute on function public.clear_media_references(text, text) to authenticated;

-- ---------------------------------------------------------------------
-- Dashboard: recent updates across all content (admin sees everything via RLS)
-- ---------------------------------------------------------------------
create or replace view public.recent_updates
with (security_invoker = true) as
  select 'experiences'::text as entity, id, (designation || ' · ' || company) as title, status, updated_at from public.experiences
  union all select 'projects', id, title, status, updated_at from public.projects
  union all select 'certificates', id, name, status, updated_at from public.certificates
  union all select 'education', id, institution, status, updated_at from public.education
  union all select 'skills', id, name, status, updated_at from public.skills
  union all select 'skill_categories', id, name, status, updated_at from public.skill_categories
  union all select 'learning_items', id, title, status, updated_at from public.learning_items
  union all select 'resumes', id, title, status, updated_at from public.resumes
  union all select 'social_links', id, coalesce(nullif(label, ''), platform), status, updated_at from public.social_links;

grant select on public.recent_updates to authenticated;
