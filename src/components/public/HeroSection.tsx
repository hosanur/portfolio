import { useState } from 'react';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import type { Profile, Resume, SiteSettings, SocialLink } from '@/lib/types';
import { openDocument, publicUrl } from '@/lib/storage';
import { safeHref } from '@/lib/format';
import { NetworkTopologyIllustration } from './NetworkTopology';
import { SocialIcon } from './SocialIcon';

interface HeroProps {
  profile: Profile | null;
  settings: SiteSettings | null;
  resume: Resume | null;
  socials: SocialLink[];
}

export function HeroSection({ profile, settings, resume, socials }: HeroProps) {
  const [cvBusy, setCvBusy] = useState(false);
  const [cvError, setCvError] = useState<string | null>(null);

  const name = settings?.hero_title || profile?.full_name || 'Hosenur Jaman Jony';
  const designation = profile?.professional_title || 'Network Engineer · ISP Operations';
  const eyebrow = settings?.hero_eyebrow || 'Network Engineering — ISP Operations';
  const intro = profile?.short_intro || settings?.hero_subtitle || '';
  const focus = profile?.current_focus || '';
  const location = profile?.location || '';
  const showTopology = settings?.show_topology ?? true;
  const heroImg = publicUrl(settings?.hero_image_path);
  const showVisual = showTopology || Boolean(heroImg);

  const heroSocials = socials.filter((s) => s.show_in_hero);

  const handleDownloadCv = async () => {
    if (!resume || cvBusy) return;
    setCvBusy(true);
    setCvError(null);
    try {
      await openDocument(resume.file_path, resume.file_name);
    } catch {
      setCvError('Unable to open CV right now. Please try again.');
    } finally {
      setCvBusy(false);
    }
  };

  return (
    <section id="top" className="relative border-b border-ink-700 bg-ink-900 tech-grid-bg">
      <div className="mx-auto max-w-frame px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left editorial column */}
          <div className={showVisual ? 'lg:col-span-7' : 'lg:col-span-10'}>
            <div className="animate-fade-up mb-6 inline-flex items-center gap-3 border border-ink-700 bg-ink-950/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="h-1.5 w-1.5 bg-signal" />
              <span>{eyebrow}</span>
            </div>

            <h1 className="animate-fade-up font-display text-[2.65rem] font-bold leading-[0.98] tracking-tightest text-paper sm:text-6xl lg:text-[4.5rem]">
              {name}
            </h1>

            <p className="animate-fade-up-delay-1 mt-5 font-mono text-sm uppercase tracking-[0.12em] text-cyan sm:text-base">
              {designation}
            </p>

            {intro && (
              <p className="animate-fade-up-delay-1 mt-7 max-w-2xl font-serif text-xl leading-relaxed text-paper/90 sm:text-2xl sm:leading-relaxed">
                {intro}
              </p>
            )}

            {(focus || location) && (
              <div className="animate-fade-up-delay-2 mt-8 grid gap-4 border-y border-ink-700 py-5 sm:grid-cols-2">
                {focus && (
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Current Focus</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-paper/90">{focus}</p>
                  </div>
                )}
                {location && (
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">Location</div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-paper/90">
                      <MapPin className="h-3.5 w-3.5 text-signal" />
                      <span>{location}</span>
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Primary actions */}
            <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="#contact"
                className="inline-flex items-center gap-2.5 bg-paper px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-950 transition-colors hover:bg-signal hover:text-paper"
              >
                <span>{settings?.hero_cta_contact || 'Contact Me'}</span>
                <ArrowDownRight className="h-4 w-4" />
              </a>

              {resume && (
                <button
                  type="button"
                  onClick={handleDownloadCv}
                  disabled={cvBusy}
                  className="inline-flex items-center gap-2.5 border border-ink-600 bg-ink-950 px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-paper transition-colors hover:border-signal hover:text-signal disabled:opacity-60"
                >
                  <Download className="h-4 w-4" />
                  <span>{cvBusy ? 'Preparing CV…' : settings?.hero_cta_cv || 'Download CV'}</span>
                </button>
              )}
            </div>
            {cvError && <p className="mt-3 font-mono text-xs text-red-400">{cvError}</p>}

            {/* Social logo buttons */}
            {heroSocials.length > 0 && (
              <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap items-center gap-3">
                {heroSocials.map((s) => {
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
                      className="group inline-flex h-10 w-10 items-center justify-center border border-ink-700 bg-ink-950 text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:bg-signal/15 hover:text-paper hover:shadow-[0_6px_18px_-6px_rgba(61,123,255,0.45)]"
                    >
                      <SocialIcon
                        platform={s.platform}
                        className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110"
                      />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right visual: custom uploaded image OR SVG network topology */}
          {showVisual && (
            <div className="animate-fade-up-delay-2 lg:col-span-5">
              {heroImg ? (
                <figure className="overflow-hidden border border-ink-700 bg-ink-950 p-3">
                  <img
                    src={heroImg}
                    alt={name}
                    className="h-auto w-full object-cover"
                  />
                </figure>
              ) : (
                <NetworkTopologyIllustration />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
