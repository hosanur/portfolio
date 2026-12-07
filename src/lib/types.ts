export type Status = 'draft' | 'published' | 'unpublished';
export type Proficiency = 'Familiar' | 'Working Knowledge' | 'Intermediate' | 'Advanced' | 'Currently Learning';

export const PROFICIENCY_LEVELS: Proficiency[] = [
  'Familiar',
  'Working Knowledge',
  'Intermediate',
  'Advanced',
  'Currently Learning',
];

export interface Publishable {
  id: string;
  status: Status;
  published_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: number;
  full_name: string;
  professional_title: string;
  short_intro: string;
  current_focus: string;
  location: string;
  email: string;
  phone: string;
  show_phone: boolean;
  photo_path: string | null;
  about_heading: string;
  about_lead: string;
  biography: string;
  career_background: string;
  isp_experience: string;
  technical_interests: string;
  professional_objectives: string;
  career_direction: string;
  availability_note: string;
  updated_at: string;
}

export type SectionKey =
  | 'about'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'gallery'
  | 'certifications'
  | 'education'
  | 'learning'
  | 'contact';

export const SECTION_KEYS: SectionKey[] = [
  'about',
  'experience',
  'skills',
  'projects',
  'gallery',
  'certifications',
  'education',
  'learning',
  'contact',
];

export const DEFAULT_NAV_LABELS: Record<SectionKey, string> = {
  about: 'About',
  experience: 'Experience',
  skills: 'Expertise',
  projects: 'Projects',
  gallery: 'Gallery',
  certifications: 'Certifications',
  education: 'Education',
  learning: 'Learning',
  contact: 'Contact',
};

export interface SiteSettings {
  id: number;
  site_title: string;
  site_url: string;
  hero_eyebrow: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_contact: string;
  hero_cta_cv: string;
  show_topology: boolean;
  hero_image_path: string | null;
  about_image_path: string | null;
  nav_labels: Partial<Record<SectionKey, string>>;
  section_visibility: Partial<Record<SectionKey, boolean>>;
  contact_heading: string;
  contact_intro: string;
  footer_text: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  og_image_path: string | null;
  favicon_path: string | null;
  updated_at: string;
}

export interface Experience extends Publishable {
  company: string;
  designation: string;
  employment_type: string;
  location: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  logo_path: string | null;
}

export interface SkillCategory extends Publishable {
  name: string;
  description: string;
}

export interface Skill extends Publishable {
  category_id: string;
  name: string;
  proficiency: Proficiency | null;
  note: string;
}

export type ProjectStatus = 'idea' | 'planned' | 'in_progress' | 'completed' | 'maintained' | 'archived';

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  idea: 'Concept',
  planned: 'Planned',
  in_progress: 'In progress',
  completed: 'Completed',
  maintained: 'Maintained',
  archived: 'Archived',
};

export interface ProjectImage {
  id: string;
  project_id: string;
  path: string;
  caption: string;
  sort_order: number;
}

export interface GalleryItem extends Publishable {
  title: string;
  caption: string;
  category: string;
  image_path: string;
  taken_on: string | null;
}

export interface Project extends Publishable {
  title: string;
  slug: string;
  summary: string;
  description: string;
  cover_path: string | null;
  tech_stack: string[];
  category: string;
  github_url: string;
  demo_url: string;
  project_status: ProjectStatus;
  is_featured: boolean;
  project_images?: ProjectImage[];
}

export interface Certificate extends Publishable {
  name: string;
  issuer: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string;
  verify_url: string;
  image_path: string | null;
  pdf_path: string | null;
  description: string;
}

export interface Education extends Publishable {
  institution: string;
  degree: string;
  subject: string;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  result: string;
  description: string;
}

export type LearningKind = 'current' | 'training' | 'lab' | 'objective' | 'future_cert' | 'roadmap_noc' | 'roadmap_core';

export const LEARNING_KIND_LABELS: Record<LearningKind, string> = {
  current: 'Currently learning',
  training: 'Technical training',
  lab: 'Lab practice',
  objective: 'Career objective',
  future_cert: 'Future certification',
  roadmap_noc: 'NOC Engineering roadmap',
  roadmap_core: 'Core Network Engineering roadmap',
};

export type LearningStage = 'planned' | 'in_progress' | 'done';
export const LEARNING_STAGE_LABELS: Record<LearningStage, string> = {
  planned: 'Planned',
  in_progress: 'In progress',
  done: 'Done',
};

export interface LearningItem extends Publishable {
  kind: LearningKind;
  title: string;
  description: string;
  provider: string;
  stage: LearningStage;
  target_label: string;
}

export interface Resume extends Publishable {
  title: string;
  file_path: string;
  file_name: string;
  file_size: number;
  uploaded_on: string;
}

export type SocialPlatform =
  | 'linkedin'
  | 'github'
  | 'email'
  | 'facebook'
  | 'x'
  | 'youtube'
  | 'website'
  | 'whatsapp'
  | 'telegram'
  | 'other';

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  linkedin: 'LinkedIn',
  github: 'GitHub',
  email: 'Email',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  website: 'Website',
  whatsapp: 'WhatsApp',
  telegram: 'Telegram',
  other: 'Other',
};

export interface SocialLink extends Publishable {
  platform: SocialPlatform;
  label: string;
  url: string;
  show_in_hero: boolean;
  show_in_footer: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  user_agent: string;
  created_at: string;
}

export type Bucket = 'media' | 'documents';

export interface MediaItem {
  id: string;
  bucket: Bucket;
  path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  alt_text: string;
  created_at: string;
  updated_at: string;
}

export interface MediaReference {
  bucket: Bucket;
  path: string;
  source: string;
  entity: string;
  entity_id: string | null;
  label: string;
}
