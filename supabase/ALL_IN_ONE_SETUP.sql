-- =====================================================================
-- 0001_schema.sql â€” Tables, indexes, triggers
-- Hosenur Jaman Jony Â· Portfolio CMS
-- Run order: 0001 â†’ 0002 â†’ 0003 â†’ 0004 â†’ seed.sql
-- =====================================================================

-- ---------- helper trigger functions ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace function public.set_published_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'published'
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    new.published_at := now();
  end if;
  return new;
end $$;

-- ---------- administrators ----------
-- A user is an administrator only if their auth user id is in this table.
-- Rows can only be added from the Supabase SQL editor (see setup_admin.sql).
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------- profile (singleton) ----------
create table if not exists public.profile (
  id                      smallint primary key default 1 check (id = 1),
  full_name               text not null default '',
  professional_title      text not null default '',
  short_intro             text not null default '',
  current_focus           text not null default '',
  location                text not null default '',
  email                   text not null default '',
  phone                   text not null default '',
  show_phone              boolean not null default false,
  photo_path              text,
  about_heading           text not null default '',
  about_lead              text not null default '',
  biography               text not null default '',
  career_background       text not null default '',
  isp_experience          text not null default '',
  technical_interests     text not null default '',
  professional_objectives text not null default '',
  career_direction        text not null default '',
  availability_note       text not null default '',
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- ---------- site settings (singleton) ----------
create table if not exists public.site_settings (
  id                    smallint primary key default 1 check (id = 1),
  site_title            text not null default '',
  site_url              text not null default '',
  hero_eyebrow          text not null default '',
  hero_title            text not null default '',
  hero_subtitle         text not null default '',
  hero_cta_contact      text not null default 'Contact me',
  hero_cta_cv           text not null default 'Download CV',
  show_topology         boolean not null default true,
  nav_labels            jsonb not null default '{}'::jsonb,
  section_visibility    jsonb not null default '{}'::jsonb,
  contact_heading       text not null default '',
  contact_intro         text not null default '',
  footer_text           text not null default '',
  seo_title             text not null default '',
  seo_description       text not null default '',
  seo_keywords          text not null default '',
  og_image_path         text,
  favicon_path          text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ---------- experiences ----------
create table if not exists public.experiences (
  id               uuid primary key default gen_random_uuid(),
  company          text not null check (char_length(company) between 1 and 200),
  designation      text not null check (char_length(designation) between 1 and 200),
  employment_type  text not null default '',
  location         text not null default '',
  start_date       date,
  end_date         date,
  is_current       boolean not null default false,
  summary          text not null default '',
  responsibilities text[] not null default '{}',
  achievements     text[] not null default '{}',
  logo_path        text,
  status           text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at     timestamptz,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint experiences_dates_chk check (end_date is null or start_date is null or end_date >= start_date)
);

-- ---------- skill categories & skills ----------
create table if not exists public.skill_categories (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 120),
  description  text not null default '',
  status       text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.skills (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid not null references public.skill_categories(id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 120),
  proficiency  text check (proficiency in ('Familiar','Working Knowledge','Intermediate','Advanced','Currently Learning')),
  note         text not null default '',
  status       text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- A skill can only be published once the owner has confirmed a proficiency label.
  constraint skills_publish_requires_label check (status <> 'published' or proficiency is not null)
);

-- ---------- projects ----------
create table if not exists public.projects (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 1 and 200),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  summary        text not null default '',
  description    text not null default '',
  cover_path     text,
  tech_stack     text[] not null default '{}',
  category       text not null default '',
  github_url     text not null default '',
  demo_url       text not null default '',
  project_status text not null default 'idea' check (project_status in ('idea','planned','in_progress','completed','maintained','archived')),
  is_featured    boolean not null default false,
  status         text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at   timestamptz,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.project_images (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  path        text not null,
  caption     text not null default '',
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- certificates ----------
create table if not exists public.certificates (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 250),
  issuer        text not null default '',
  issue_date    date,
  expiry_date   date,
  credential_id text not null default '',
  verify_url    text not null default '',
  image_path    text,
  pdf_path      text,
  description   text not null default '',
  status        text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at  timestamptz,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- education ----------
create table if not exists public.education (
  id           uuid primary key default gen_random_uuid(),
  institution  text not null check (char_length(institution) between 1 and 250),
  degree       text not null default '',
  subject      text not null default '',
  start_date   date,
  end_date     date,
  is_current   boolean not null default false,
  result       text not null default '',
  description  text not null default '',
  status       text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- learning & development ----------
create table if not exists public.learning_items (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('current','training','lab','objective','future_cert','roadmap_noc','roadmap_core')),
  title        text not null check (char_length(title) between 1 and 250),
  description  text not null default '',
  provider     text not null default '',
  stage        text not null default 'planned' check (stage in ('planned','in_progress','done')),
  target_label text not null default '',
  status       text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at timestamptz,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------- resumes ----------
create table if not exists public.resumes (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 200),
  file_path     text not null,
  file_name     text not null default 'cv.pdf',
  file_size     bigint not null default 0,
  uploaded_on   date not null default current_date,
  status        text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at  timestamptz,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------- social links ----------
create table if not exists public.social_links (
  id             uuid primary key default gen_random_uuid(),
  platform       text not null check (platform in ('linkedin','github','email','facebook','x','youtube','website','whatsapp','telegram','other')),
  label          text not null default '',
  url            text not null check (char_length(url) between 3 and 500),
  show_in_hero   boolean not null default true,
  show_in_footer boolean not null default true,
  status         text not null default 'draft' check (status in ('draft','published','unpublished')),
  published_at   timestamptz,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------- contact messages ----------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  subject    text not null default '',
  message    text not null,
  is_read    boolean not null default false,
  ip_hash    text,
  user_agent text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- media library ----------
create table if not exists public.media (
  id          uuid primary key default gen_random_uuid(),
  bucket      text not null check (bucket in ('media','documents')),
  path        text not null,
  file_name   text not null,
  mime_type   text not null,
  size_bytes  bigint not null default 0,
  alt_text    text not null default '',
  uploaded_by uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (bucket, path)
);

-- ---------- indexes ----------
create index if not exists experiences_status_order_idx   on public.experiences (status, sort_order);
create index if not exists skill_categories_status_idx    on public.skill_categories (status, sort_order);
create index if not exists skills_category_idx            on public.skills (category_id, sort_order);
create index if not exists skills_status_idx              on public.skills (status);
create index if not exists projects_status_order_idx      on public.projects (status, sort_order);
create index if not exists projects_featured_idx          on public.projects (is_featured) where is_featured;
create index if not exists project_images_project_idx     on public.project_images (project_id, sort_order);
create index if not exists certificates_status_order_idx  on public.certificates (status, sort_order);
create index if not exists certificates_pdf_path_idx      on public.certificates (pdf_path);
create index if not exists education_status_order_idx     on public.education (status, sort_order);
create index if not exists learning_items_kind_idx        on public.learning_items (kind, status, sort_order);
create index if not exists resumes_status_published_idx   on public.resumes (status, published_at desc);
create index if not exists resumes_file_path_idx          on public.resumes (file_path);
create index if not exists social_links_status_order_idx  on public.social_links (status, sort_order);
create index if not exists contact_messages_created_idx   on public.contact_messages (created_at desc);
create index if not exists contact_messages_ip_idx        on public.contact_messages (ip_hash, created_at desc);
create index if not exists media_created_idx              on public.media (created_at desc);

-- ---------- triggers ----------
do $$
declare t text;
begin
  foreach t in array array['profile','site_settings','experiences','skill_categories','skills','projects',
                           'project_images','certificates','education','learning_items','resumes',
                           'social_links','contact_messages','media']
  loop
    execute format('drop trigger if exists trg_%1$s_updated_at on public.%1$I', t);
    execute format('create trigger trg_%1$s_updated_at before update on public.%1$I
                    for each row execute function public.set_updated_at()', t);
  end loop;

  foreach t in array array['experiences','skill_categories','skills','projects','certificates',
                           'education','learning_items','resumes','social_links']
  loop
    execute format('drop trigger if exists trg_%1$s_published_at on public.%1$I', t);
    execute format('create trigger trg_%1$s_published_at before insert or update on public.%1$I
                    for each row execute function public.set_published_at()', t);
  end loop;
end $$;


-- =====================================================================
-- 0002_rls.sql â€” Authorization & Row Level Security
-- Every table has RLS enabled. Public visitors (anon) can only read
-- published content. Only users listed in public.admins can write.
-- =====================================================================

-- ---------- is_admin() ----------
-- SECURITY DEFINER so it can read public.admins regardless of the caller's RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- enable RLS everywhere ----------
alter table public.admins            enable row level security;
alter table public.profile           enable row level security;
alter table public.site_settings     enable row level security;
alter table public.experiences       enable row level security;
alter table public.skill_categories  enable row level security;
alter table public.skills            enable row level security;
alter table public.projects          enable row level security;
alter table public.project_images    enable row level security;
alter table public.certificates      enable row level security;
alter table public.education         enable row level security;
alter table public.learning_items    enable row level security;
alter table public.resumes           enable row level security;
alter table public.social_links      enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.media             enable row level security;

-- ---------- table privileges ----------
-- Privileges are a coarse first gate; RLS policies below decide row access.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profile, public.site_settings, public.experiences, public.skill_categories,
                public.skills, public.projects, public.project_images, public.certificates,
                public.education, public.learning_items, public.resumes, public.social_links
  to anon, authenticated;
grant insert, update, delete on public.profile, public.site_settings, public.experiences,
                public.skill_categories, public.skills, public.projects, public.project_images,
                public.certificates, public.education, public.learning_items, public.resumes,
                public.social_links
  to authenticated;
grant select, update, delete on public.contact_messages to authenticated;   -- no direct INSERT: use submit_contact_message()
grant select, insert, update, delete on public.media to authenticated;
grant select on public.admins to authenticated;

-- ---------- admins ----------
drop policy if exists admins_self_read on public.admins;
create policy admins_self_read on public.admins
  for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies: administrators are managed only from the SQL editor.

-- ---------- singletons: profile & site_settings ----------
drop policy if exists profile_public_read on public.profile;
create policy profile_public_read on public.profile for select to anon, authenticated using (true);
drop policy if exists profile_admin_insert on public.profile;
create policy profile_admin_insert on public.profile for insert to authenticated with check (public.is_admin());
drop policy if exists profile_admin_update on public.profile;
create policy profile_admin_update on public.profile for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select to anon, authenticated using (true);
drop policy if exists site_settings_admin_insert on public.site_settings;
create policy site_settings_admin_insert on public.site_settings for insert to authenticated with check (public.is_admin());
drop policy if exists site_settings_admin_update on public.site_settings;
create policy site_settings_admin_update on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- content tables with publishing workflow ----------
do $$
declare t text;
begin
  foreach t in array array['experiences','skill_categories','skills','projects','certificates',
                           'education','learning_items','resumes','social_links']
  loop
    execute format('drop policy if exists %1$s_public_read on public.%1$I', t);
    execute format($p$create policy %1$s_public_read on public.%1$I
                     for select to anon, authenticated
                     using (status = 'published' or public.is_admin())$p$, t);

    execute format('drop policy if exists %1$s_admin_insert on public.%1$I', t);
    execute format('create policy %1$s_admin_insert on public.%1$I
                     for insert to authenticated with check (public.is_admin())', t);

    execute format('drop policy if exists %1$s_admin_update on public.%1$I', t);
    execute format('create policy %1$s_admin_update on public.%1$I
                     for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);

    execute format('drop policy if exists %1$s_admin_delete on public.%1$I', t);
    execute format('create policy %1$s_admin_delete on public.%1$I
                     for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- ---------- project_images: visible when the parent project is published ----------
drop policy if exists project_images_public_read on public.project_images;
create policy project_images_public_read on public.project_images
  for select to anon, authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.projects p where p.id = project_id and p.status = 'published')
  );
drop policy if exists project_images_admin_insert on public.project_images;
create policy project_images_admin_insert on public.project_images for insert to authenticated with check (public.is_admin());
drop policy if exists project_images_admin_update on public.project_images;
create policy project_images_admin_update on public.project_images for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists project_images_admin_delete on public.project_images;
create policy project_images_admin_delete on public.project_images for delete to authenticated using (public.is_admin());

-- ---------- contact_messages: admin only ----------
drop policy if exists contact_messages_admin_read on public.contact_messages;
create policy contact_messages_admin_read on public.contact_messages for select to authenticated using (public.is_admin());
drop policy if exists contact_messages_admin_update on public.contact_messages;
create policy contact_messages_admin_update on public.contact_messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists contact_messages_admin_delete on public.contact_messages;
create policy contact_messages_admin_delete on public.contact_messages for delete to authenticated using (public.is_admin());

-- ---------- media: admin only ----------
drop policy if exists media_admin_read on public.media;
create policy media_admin_read on public.media for select to authenticated using (public.is_admin());
drop policy if exists media_admin_insert on public.media;
create policy media_admin_insert on public.media for insert to authenticated with check (public.is_admin());
drop policy if exists media_admin_update on public.media;
create policy media_admin_update on public.media for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists media_admin_delete on public.media;
create policy media_admin_delete on public.media for delete to authenticated using (public.is_admin());


-- =====================================================================
-- 0003_storage.sql â€” Storage buckets & policies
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


-- =====================================================================
-- 0004_functions.sql â€” Server-side RPC functions & admin views
-- =====================================================================

-- ---------------------------------------------------------------------
-- Contact form: server-side validation + spam protection
--   * honeypot field (bots fill hidden inputs) â†’ silently accepted, not stored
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
    raise exception 'Please enter your name (2â€“120 characters).' using errcode = 'P0001';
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
  select 'experiences'::text as entity, id, (designation || ' Â· ' || company) as title, status, updated_at from public.experiences
  union all select 'projects', id, title, status, updated_at from public.projects
  union all select 'certificates', id, name, status, updated_at from public.certificates
  union all select 'education', id, institution, status, updated_at from public.education
  union all select 'skills', id, name, status, updated_at from public.skills
  union all select 'skill_categories', id, name, status, updated_at from public.skill_categories
  union all select 'learning_items', id, title, status, updated_at from public.learning_items
  union all select 'resumes', id, title, status, updated_at from public.resumes
  union all select 'social_links', id, coalesce(nullif(label, ''), platform), status, updated_at from public.social_links;

grant select on public.recent_updates to authenticated;


-- =====================================================================
-- seed.sql â€” Initial content (safe to run once; re-running is idempotent)
--
-- Only CONFIRMED information is filled in. Everything else is left blank
-- for the owner to complete in the Admin Dashboard.
-- Skills, project ideas and learning roadmap items are inserted as DRAFTS:
-- they are NOT visible on the public website until the owner reviews,
-- confirms and publishes them.
-- =====================================================================

insert into public.profile (id, full_name, professional_title, short_intro, current_focus, about_heading, about_lead, career_direction)
values (
  1,
  'Hosenur Jaman Jony',
  'Network Engineer Â· ISP Operations',
  'I work in the Internet Service Provider industry across customer and technical support, network troubleshooting and day-to-day network infrastructure operations.',
  'Building towards NOC and Core Network Engineering.',
  'Keeping subscribers connected, one layer at a time.',
  'My work sits where customers meet the network â€” diagnosing faults, supporting access infrastructure and learning how ISP networks are built and operated end to end.',
  'Developing towards NOC Engineering and Core Network Engineering.'
)
on conflict (id) do nothing;

insert into public.site_settings (id, site_title, hero_eyebrow, hero_subtitle, nav_labels, section_visibility,
                                  contact_heading, contact_intro, footer_text, seo_title, seo_description, seo_keywords)
values (
  1,
  'Hosenur Jaman Jony',
  'Network Engineering â€” ISP Operations',
  'Network support, troubleshooting and ISP infrastructure operations.',
  '{"about":"About","experience":"Experience","skills":"Expertise","projects":"Projects","certifications":"Certifications","education":"Education","learning":"Learning","contact":"Contact"}'::jsonb,
  '{"about":true,"experience":true,"skills":true,"projects":true,"certifications":true,"education":true,"learning":true,"contact":true}'::jsonb,
  'Let''s talk networks.',
  'For roles, collaboration or a technical conversation about ISP operations, send a message and I will reply by email.',
  'Built and maintained by Hosenur Jaman Jony.',
  'Hosenur Jaman Jony â€” Network Engineering Â· ISP Operations',
  'Portfolio of Hosenur Jaman Jony â€” ISP operations, network support and network infrastructure, building towards NOC and core network engineering.',
  'network engineer, ISP, NOC, GPON, MikroTik, network support'
)
on conflict (id) do nothing;

-- ---------- Skill categories & skills (DRAFT, no proficiency yet) ----------
do $$
declare c_net uuid; c_isp uuid; c_mon uuid; c_os uuid;
begin
  if exists (select 1 from public.skill_categories) then return; end if;

  insert into public.skill_categories (name, description, sort_order) values ('Networking', 'Protocols and fundamentals', 1) returning id into c_net;
  insert into public.skill_categories (name, description, sort_order) values ('ISP Infrastructure', 'Access and optical network platforms', 2) returning id into c_isp;
  insert into public.skill_categories (name, description, sort_order) values ('Monitoring & Troubleshooting', 'Visibility and fault isolation', 3) returning id into c_mon;
  insert into public.skill_categories (name, description, sort_order) values ('Operating Systems & Tools', 'Daily working environment', 4) returning id into c_os;

  insert into public.skills (category_id, name, sort_order)
  select c_net, n, o from unnest(array['TCP/IP','IPv4','Subnetting','VLAN','Routing','Switching','NAT','DHCP','DNS','OSPF','BGP']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_isp, n, o from unnest(array['MikroTik RouterOS','BDCOM OLT','Huawei GPON','VSOL GPON','EPON','GPON','ONU/ONT','Fiber Optics','Optical Power','PON Architecture']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_mon, n, o from unnest(array['Zabbix','Wireshark','Ping','Traceroute','MTR','Telnet','Network Troubleshooting']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_os, n, o from unnest(array['Windows','Linux','Network Utilities','Network Documentation']) with ordinality as t(n, o);
end $$;

-- ---------- Project ideas (DRAFT, status = idea) ----------
do $$
begin
  if exists (select 1 from public.projects) then return; end if;
  insert into public.projects (title, slug, summary, category, project_status, sort_order) values
    ('ISP Engineer Toolbox',               'isp-engineer-toolbox',               'A collection of everyday utilities for ISP support and operations engineers.', 'Tooling', 'idea', 1),
    ('Network Configuration Diff Analyzer','network-configuration-diff-analyzer','Compare two device configurations and highlight meaningful changes.',           'Tooling', 'idea', 2),
    ('Network Log Analyzer',               'network-log-analyzer',               'Parse and summarise device logs to speed up fault isolation.',                  'Monitoring', 'idea', 3),
    ('Network Diagram Generator',          'network-diagram-generator',          'Generate clean topology diagrams from structured device data.',                'Documentation', 'idea', 4),
    ('Fiber Color Code & Core Finder',     'fiber-color-code-core-finder',       'Look up fibre core and tube colours quickly in the field.',                    'Fiber', 'idea', 5),
    ('Network Command Generator',          'network-command-generator',          'Produce vendor-specific CLI commands from simple inputs.',                     'Tooling', 'idea', 6),
    ('PON Splitter Tree Calculator',       'pon-splitter-tree-calculator',       'Plan splitter cascades and estimate optical loss budgets.',                    'Fiber', 'idea', 7),
    ('AI Troubleshooting Assistant',       'ai-troubleshooting-assistant',       'Guided troubleshooting for common subscriber and access-network faults.',      'Automation', 'idea', 8),
    ('Network Monitoring Projects',        'network-monitoring-projects',        'Monitoring dashboards and alerting experiments.',                              'Monitoring', 'idea', 9);
end $$;

-- ---------- Learning roadmap (DRAFT) ----------
do $$
begin
  if exists (select 1 from public.learning_items) then return; end if;
  insert into public.learning_items (kind, title, description, stage, sort_order) values
    ('roadmap_noc',  'Monitoring & alerting fundamentals', 'Zabbix templates, triggers and escalation.',               'planned', 1),
    ('roadmap_noc',  'Incident handling',                  'Ticket workflow, fault isolation and clear handover notes.', 'planned', 2),
    ('roadmap_noc',  'Routing & switching operations',     'Day-to-day routing, VLAN and switching tasks at NOC level.', 'planned', 3),
    ('roadmap_core', 'Dynamic routing',                    'OSPF design and operation in lab environments.',             'planned', 1),
    ('roadmap_core', 'BGP for ISPs',                       'Upstream peering, policies and route filtering.',            'planned', 2),
    ('roadmap_core', 'Core network design',                'Redundancy, capacity planning and documentation.',           'planned', 3);
end $$;

