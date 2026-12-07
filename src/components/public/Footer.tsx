import { Link } from 'react-router-dom';
import { DEFAULT_NAV_LABELS, type Profile, type SectionKey, type SiteSettings, type SocialLink } from '@/lib/types';
import { safeHref } from '@/lib/format';
import { SocialIcon } from './SocialIcon';

interface FooterProps {
  profile: Profile | null;
  settings: SiteSettings | null;
  visibleSections: SectionKey[];
  socials: SocialLink[];
}

export function Footer({ profile, settings, visibleSections, socials }: FooterProps) {
  const year = new Date().getFullYear();
  const labels = { ...DEFAULT_NAV_LABELS, ...(settings?.nav_labels ?? {}) };
  const footerSocials = socials.filter((s) => s.show_in_footer);

  return (
    <footer className="bg-ink-950 py-14 text-muted">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <div className="grid gap-10 border-b border-ink-800 pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="font-display text-lg font-semibold text-paper">
              {profile?.full_name || 'Hosenur Jaman Jony'}
            </div>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-cyan">
              {profile?.professional_title || 'Network Engineer · ISP Operations'}
            </p>
            {settings?.footer_text && (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-dim">
                {settings.footer_text}
              </p>
            )}
          </div>

          <div className="md:col-span-4">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Navigation
            </div>
            <nav aria-label="Footer navigation" className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
              {visibleSections.map((key) => (
                <a key={key} href={`#${key}`} className="text-muted hover:text-paper">
                  {labels[key]}
                </a>
              ))}
            </nav>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Connect
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {footerSocials.map((s) => {
                const href = safeHref(s.url);
                if (!href) return null;
                const title = s.label || s.platform;
                return (
                  <a
                    key={s.id}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={title}
                    title={title}
                    className="group inline-flex h-9 w-9 items-center justify-center border border-ink-700 bg-ink-900 text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:bg-signal/15 hover:text-paper"
                  >
                    <SocialIcon platform={s.platform} className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                  </a>
                );
              })}
              {footerSocials.length === 0 && profile?.email && (
                <a href={`mailto:${profile.email}`} className="text-sm text-muted hover:text-paper">
                  {profile.email}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-dim">
          <span>
            © {year} {profile?.full_name || 'Hosenur Jaman Jony'}. All rights reserved.
          </span>
          <Link to="/admin" className="hover:text-muted">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
