-- =====================================================================
-- 0002_rls.sql — Authorization & Row Level Security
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
