import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, RefreshCw } from 'lucide-react';
import { loadPublicContent, type PublicContent } from '@/lib/content';
import { isConfigured, errorMessage } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { publicUrl } from '@/lib/storage';
import { type Profile, type SectionKey, type SiteSettings } from '@/lib/types';
import { Navbar } from '@/components/public/Navbar';
import { HeroSection } from '@/components/public/HeroSection';
import { AboutSection } from '@/components/public/AboutSection';
import { ExperienceSection } from '@/components/public/ExperienceSection';
import { SkillsSection } from '@/components/public/SkillsSection';
import { ProjectsSection } from '@/components/public/ProjectsSection';
import { GallerySection } from '@/components/public/GallerySection';
import { CertificationsSection } from '@/components/public/CertificationsSection';
import { EducationSection } from '@/components/public/EducationSection';
import { LearningSection } from '@/components/public/LearningSection';
import { ContactSection } from '@/components/public/ContactSection';
import { ResumeSection } from '@/components/public/ResumeSection';
import { Footer } from '@/components/public/Footer';

const FALLBACK_PROFILE: Profile = {
  id: 1,
  full_name: 'Hosenur Jaman Jony',
  professional_title: 'Network Engineer · ISP Operations',
  short_intro:
    'I work in the Internet Service Provider industry across customer and technical support, network troubleshooting and day-to-day network infrastructure operations.',
  current_focus: 'Building towards NOC and Core Network Engineering.',
  location: '',
  email: '',
  phone: '',
  show_phone: false,
  photo_path: null,
  about_heading: 'Keeping subscribers connected, one layer at a time.',
  about_lead:
    'My work sits where customers meet the network — diagnosing faults, supporting access infrastructure and learning how ISP networks are built and operated end to end.',
  biography: '',
  career_background: '',
  isp_experience: '',
  technical_interests: '',
  professional_objectives: '',
  career_direction: 'Developing towards NOC Engineering and Core Network Engineering.',
  availability_note: '',
  updated_at: '',
};

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  site_title: 'Hosenur Jaman Jony',
  site_url: '',
  hero_eyebrow: 'Network Engineering — ISP Operations',
  hero_title: '',
  hero_subtitle: 'Network support, troubleshooting and ISP infrastructure operations.',
  hero_cta_contact: 'Contact Me',
  hero_cta_cv: 'Download CV',
  show_topology: true,
  hero_image_path: null,
  about_image_path: null,
  nav_labels: {},
  section_visibility: { about: true, contact: true },
  contact_heading: "Let's talk networks.",
  contact_intro: 'Connect your Supabase project to enable the live CMS and contact form.',
  footer_text: 'Built and maintained by Hosenur Jaman Jony.',
  seo_title: 'Hosenur Jaman Jony — Network Engineering · ISP Operations',
  seo_description:
    'Portfolio of Hosenur Jaman Jony — ISP operations, network support and network infrastructure, building towards NOC and core network engineering.',
  seo_keywords: '',
  og_image_path: null,
  favicon_path: null,
  updated_at: '',
};

export function HomePage() {
  const [params] = useSearchParams();
  const { isAdmin, loading: authLoading } = useAuth();
  const wantsPreview = params.get('preview') === '1';
  const preview = wantsPreview && isAdmin;

  const [data, setData] = useState<PublicContent | null>(null);
  const [loading, setLoading] = useState(isConfigured);
  const [err, setErr] = useState<string | null>(null);

  const fetchContent = async () => {
    if (!isConfigured) {
      setData({
        profile: FALLBACK_PROFILE,
        settings: FALLBACK_SETTINGS,
        experiences: [],
        categories: [],
        projects: [],
        gallery: [],
        certificates: [],
        education: [],
        learning: [],
        resume: null,
        socials: [],
        preview: false,
      });
      setLoading(false);
      return;
    }
    setLoading(true);
    setErr(null);
    try {
      const res = await loadPublicContent(preview);
      setData(res);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (wantsPreview && authLoading) return;
    fetchContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview, authLoading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-ink-900 text-paper">
        <div className="mx-auto max-w-frame px-5 py-24 sm:px-8">
          <div className="h-4 w-48 animate-pulse bg-ink-800" />
          <div className="mt-6 h-14 w-2/3 animate-pulse bg-ink-800" />
          <div className="mt-4 h-6 w-1/2 animate-pulse bg-ink-800" />
        </div>
      </div>
    );
  }

  if (err || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-900 px-5 text-paper">
        <div className="max-w-md border border-ink-700 bg-ink-950 p-8">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-red-400">
            Connection Error
          </div>
          <h1 className="mt-3 font-display text-2xl font-semibold">Unable to load portfolio content</h1>
          <p className="mt-3 text-sm text-muted">{err || 'Please check your Supabase configuration.'}</p>
          <button
            type="button"
            onClick={fetchContent}
            className="mt-6 inline-flex items-center gap-2 bg-paper px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-ink-950"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const profile = data.profile ?? FALLBACK_PROFILE;
  const settings = data.settings ?? FALLBACK_SETTINGS;
  const vis = settings.section_visibility ?? {};
  const isEnabled = (k: SectionKey) => vis[k] !== false;

  const hasAbout =
    isEnabled('about') &&
    Boolean(
      profile.about_lead ||
        profile.biography ||
        profile.career_background ||
        profile.isp_experience ||
        profile.technical_interests ||
        profile.professional_objectives ||
        profile.career_direction,
    );

  const sectionHasContent: Record<SectionKey, boolean> = {
    about: hasAbout,
    experience: isEnabled('experience') && data.experiences.length > 0,
    skills: isEnabled('skills') && data.categories.length > 0,
    projects: isEnabled('projects') && data.projects.length > 0,
    gallery: isEnabled('gallery') && data.gallery.length > 0,
    certifications: isEnabled('certifications') && data.certificates.length > 0,
    education: isEnabled('education') && data.education.length > 0,
    learning: isEnabled('learning') && data.learning.length > 0,
    contact: isEnabled('contact'),
  };

  const sectionOrder: SectionKey[] = [
    'about',
    'skills',
    'experience',
    'projects',
    'gallery',
    'certifications',
    'education',
    'learning',
    'contact',
  ];
  const visibleSections = sectionOrder.filter((k) => sectionHasContent[k]);
  const hasResumeSection = Boolean(data.resume);
  const indexOf = (k: SectionKey) => {
    const pos = visibleSections.indexOf(k) + 1;
    if (k === 'contact' && hasResumeSection) return pos + 1;
    return pos;
  };
  const resumeIndex = visibleSections.indexOf('contact') >= 0
    ? visibleSections.indexOf('contact') + 1
    : visibleSections.length + 1;
  const exploreTarget = sectionHasContent.projects
    ? '#projects'
    : sectionHasContent.skills
      ? '#skills'
      : '#about';

  const seoTitle = settings.seo_title || `${profile.full_name} — ${profile.professional_title}`;
  const seoDesc = settings.seo_description || profile.short_intro;
  const ogImage = publicUrl(settings.og_image_path);
  const favicon = publicUrl(settings.favicon_path);

  return (
    <div className="min-h-screen bg-ink-900 text-paper">
      <Helmet>
        <title>{seoTitle}</title>
        {seoDesc && <meta name="description" content={seoDesc} />}
        {settings.seo_keywords && <meta name="keywords" content={settings.seo_keywords} />}
        <meta property="og:title" content={seoTitle} />
        {seoDesc && <meta property="og:description" content={seoDesc} />}
        {ogImage && <meta property="og:image" content={ogImage} />}
        {settings.site_url && <link rel="canonical" href={settings.site_url} />}
        {favicon && <link rel="icon" href={favicon} />}
      </Helmet>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-signal focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-paper"
      >
        Skip to content
      </a>

      {!isConfigured && (
        <div className="border-b border-signal/40 bg-signal/15 px-5 py-2.5 text-center font-mono text-xs text-paper">
          Supabase is not connected yet — showing confirmed starter profile. Follow{' '}
          <span className="underline">SETUP_GUIDE.md</span> to connect your database and live CMS.
        </div>
      )}

      {preview && (
        <div className="border-b border-cyan/40 bg-cyan/15 px-5 py-2.5">
          <div className="mx-auto flex max-w-frame flex-wrap items-center justify-between gap-3 font-mono text-xs text-cyan">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-3.5 w-3.5" />
              <span>PREVIEW MODE — Draft and unpublished items are visible only to you.</span>
            </span>
            <div className="flex items-center gap-4">
              <Link to="/" className="underline hover:text-paper">
                Exit preview
              </Link>
              <Link to="/admin" className="underline hover:text-paper">
                Back to Admin
              </Link>
            </div>
          </div>
        </div>
      )}

      <Navbar
        profile={profile}
        settings={settings}
        visibleSections={visibleSections}
        resume={data.resume}
      />

      <main id="main-content">
        <HeroSection
          profile={profile}
          settings={settings}
          resume={data.resume}
          socials={data.socials}
          exploreTarget={exploreTarget}
        />

        {sectionHasContent.about && (
          <AboutSection index={indexOf('about')} profile={profile} settings={settings} />
        )}
        {sectionHasContent.skills && (
          <SkillsSection index={indexOf('skills')} categories={data.categories} />
        )}
        {sectionHasContent.experience && (
          <ExperienceSection index={indexOf('experience')} items={data.experiences} />
        )}
        {sectionHasContent.projects && (
          <ProjectsSection index={indexOf('projects')} items={data.projects} preview={preview} />
        )}
        {sectionHasContent.gallery && (
          <GallerySection index={indexOf('gallery')} items={data.gallery} />
        )}
        {sectionHasContent.certifications && (
          <CertificationsSection index={indexOf('certifications')} items={data.certificates} />
        )}
        {sectionHasContent.education && (
          <EducationSection index={indexOf('education')} items={data.education} />
        )}
        {sectionHasContent.learning && (
          <LearningSection index={indexOf('learning')} items={data.learning} />
        )}
        {data.resume && <ResumeSection index={resumeIndex} resume={data.resume} />}
        {sectionHasContent.contact && (
          <ContactSection
            index={indexOf('contact')}
            profile={profile}
            settings={settings}
            socials={data.socials}
          />
        )}
      </main>

      <Footer
        profile={profile}
        settings={settings}
        visibleSections={visibleSections}
        socials={data.socials}
      />
    </div>
  );
}
