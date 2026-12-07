-- =====================================================================
-- 0001_schema.sql — Tables, indexes, triggers
-- Hosenur Jaman Jony · Portfolio CMS
-- Run order: 0001 → 0002 → 0003 → 0004 → seed.sql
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
  hero_image_path       text,
  about_image_path      text,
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
