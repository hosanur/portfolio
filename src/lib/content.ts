import { supabase } from './supabase';
import type {
  Certificate,
  Education,
  Experience,
  GalleryItem,
  LearningItem,
  Profile,
  Project,
  Resume,
  SiteSettings,
  Skill,
  SkillCategory,
  SocialLink,
} from './types';

export interface PublicContent {
  profile: Profile | null;
  settings: SiteSettings | null;
  experiences: Experience[];
  categories: (SkillCategory & { skills: Skill[] })[];
  projects: Project[];
  gallery: GalleryItem[];
  certificates: Certificate[];
  education: Education[];
  learning: LearningItem[];
  resume: Resume | null;
  socials: SocialLink[];
  preview: boolean;
}

/**
 * Loads all public content directly from the database on every visit,
 * so changes made in the Admin Dashboard appear without redeployment.
 *
 * In preview mode (admin signed in + ?preview=1) unpublished rows are
 * included — Row Level Security only returns them to administrators.
 */
export async function loadPublicContent(preview: boolean): Promise<PublicContent> {
  const visible = preview ? ['draft', 'published', 'unpublished'] : ['published'];

  const [profile, settings, experiences, categories, skills, projects, gallery, certificates, education, learning, resume, socials] =
    await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('experiences').select('*').in('status', visible).order('sort_order').order('start_date', { ascending: false }),
      supabase.from('skill_categories').select('*').in('status', visible).order('sort_order'),
      supabase.from('skills').select('*').in('status', visible).order('sort_order'),
      supabase.from('projects').select('*, project_images(*)').in('status', visible).order('sort_order'),
      supabase.from('gallery_items').select('*').in('status', visible).order('sort_order').order('created_at', { ascending: false }),
      supabase.from('certificates').select('*').in('status', visible).order('sort_order'),
      supabase.from('education').select('*').in('status', visible).order('sort_order'),
      supabase.from('learning_items').select('*').in('status', visible).order('sort_order'),
      supabase
        .from('resumes')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from('social_links').select('*').in('status', visible).order('sort_order'),
    ]);

  const firstError = [profile, settings, experiences, categories, skills, projects, certificates, education, learning, resume, socials].find(
    (r) => r.error,
  )?.error;
  if (firstError) throw firstError;

  const skillRows = (skills.data ?? []) as Skill[];
  const cats = ((categories.data ?? []) as SkillCategory[])
    .map((c) => ({ ...c, skills: skillRows.filter((s) => s.category_id === c.id && (preview || s.proficiency)) }))
    .filter((c) => c.skills.length > 0);

  const projectRows = ((projects.data ?? []) as Project[]).map((p) => ({
    ...p,
    project_images: [...(p.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
  }));

  return {
    profile: (profile.data as Profile) ?? null,
    settings: (settings.data as SiteSettings) ?? null,
    experiences: (experiences.data ?? []) as Experience[],
    categories: cats,
    projects: projectRows,
    gallery: (gallery.data ?? []) as GalleryItem[],
    certificates: (certificates.data ?? []) as Certificate[],
    education: (education.data ?? []) as Education[],
    learning: (learning.data ?? []) as LearningItem[],
    resume: (resume.data as Resume) ?? null,
    socials: (socials.data ?? []) as SocialLink[],
    preview,
  };
}

export async function loadProject(slug: string, preview: boolean): Promise<Project | null> {
  let q = supabase.from('projects').select('*, project_images(*)').eq('slug', slug);
  if (!preview) q = q.eq('status', 'published');
  const { data, error } = await q.maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const p = data as Project;
  return { ...p, project_images: [...(p.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order) };
}
