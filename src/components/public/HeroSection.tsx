import { useState } from 'react';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import type { Profile, Resume, SiteSettings, SocialLink } from '@/lib/types';
import { openDocument, publicUrl } from '@/lib/storage';
import { safeHref } from '@/lib/format';
import { NetworkTopologyIllustration } from './NetworkTopology';
import { FiberBackground } from './FiberBackground';
import { SocialIcon } from './SocialIcon';

interface HeroProps {
  profile: Profile | null;
  settings: SiteSettings | null;
  resume: Resume | null;
  socials: SocialLink[];
  exploreTarget?: string;
}

export function HeroSection({ profile, settings, resume, socials, exploreTarget = '#projects' }: HeroProps) {
  const [cvBusy, setCvBusy] = useState(false);
  const [cvNotice, setCvNotice] = useState<string | null>(null);

  const name = settings?.hero_title || profile?.full_name || 'Hosenur Jaman Jony';
  const intro = profile?.short_intro || '';
  const focus = profile?.current_focus || '';
  const location = profile?.location || '';
  const showTopology = settings?.show_topology ?? true;

  // Use uploaded Hero image if set, otherwise seamlessly use the uploaded Profile portrait.
  const portraitUrl = publicUrl(settings?.hero_image_path || profile?.photo_path);
  const showVisual = Boolean(portraitUrl) || showTopology;

  const heroSocials = socials.filter((s) => s.show_in_hero);

  const handleDownloadCv = async () => {
    if (cvBusy) return;
    if (!resume) {
      setCvNotice('CV will be available here once published from the Admin Dashboard.');
      return;
    }
    setCvBusy(true);
    setCvNotice(null);
    try {
      await openDocument(resume.file_path, resume.file_name);
    } catch {
      setCvNotice('Unable to open CV right now. Please try again.');
    } finally {
      setCvBusy(false);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-ink-700/80 bg-ink-950 neo-grid-bg"
    >
      <FiberBackground />

      <div className="relative z-10 mx-auto max-w-frame px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left editorial column */}
          <div className={showVisual ? 'lg:col-span-7' : 'lg:col-span-10'}>
            {/* Role & discipline masthead */}
            <div className="animate-fade-up flex items-start gap-3.5">
              <span className="mt-1.5 h-9 w-[2px] shrink-0 bg-signal" aria-hidden="true" />
              <div>
                <div className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-signal">
                  NETWORK ENGINEER
                </div>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
                  ISP INFRASTRUCTURE &amp; NETWORK OPERATIONS
                </div>
              </div>
            </div>

            {/* Oversized editorial name */}
            <h1 className="animate-fade-up mt-7 font-display text-[2.75rem] font-bold leading-[0.95] tracking-tightest text-paper sm:text-6xl lg:text-[4.85rem]">
              {name}
            </h1>

            {/* Editorial headline */}
            <p className="animate-fade-up-delay-1 mt-7 max-w-2xl font-serif text-2xl leading-[1.35] text-paper/95 sm:text-[1.85rem]">
              Building Reliable Networks.{' '}
              <span className="italic text-signal">Connecting What&apos;s Next.</span>
            </p>

            {/* Short database-driven introduction */}
            {intro && (
              <p className="animate-fade-up-delay-1 mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                {intro}
              </p>
            )}

            {/* Focus & location hairline metadata */}
            {(focus || location) && (
              <div className="animate-fade-up-delay-2 mt-8 grid gap-5 border-y border-ink-700/80 py-5 sm:grid-cols-2">
                {focus && (
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
                      Current Direction
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-paper/90">{focus}</p>
                  </div>
                )}
                {location && (
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
                      Location
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-paper/90">
                      <MapPin className="h-3.5 w-3.5 text-signal" />
                      <span>{location}</span>
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Two primary CTA links: Explore My Work & Download CV */}
            <div className="animate-fade-up-delay-2 mt-9 flex flex-wrap items-center gap-4">
              <a
                href={exploreTarget}
                className="group inline-flex items-center gap-2.5 bg-signal px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-ink-950 transition-all duration-200 hover:-translate-y-0.5 hover:bg-paper hover:shadow-[0_10px_28px_-10px_rgba(84,214,255,0.65)]"
              >
                <span>Explore My Work</span>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>

              <button
                type="button"
                onClick={handleDownloadCv}
                disabled={cvBusy}
                className="inline-flex items-center gap-2.5 border border-ink-600 bg-ink-900/80 px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] text-paper transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:text-signal disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>{cvBusy ? 'Preparing CV…' : settings?.hero_cta_cv || 'Download CV'}</span>
              </button>
            </div>

            {cvNotice && <p className="mt-3 font-mono text-xs text-signal/90">{cvNotice}</p>}

            {/* Social brand icon buttons */}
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
                      className="group inline-flex h-10 w-10 items-center justify-center border border-ink-700 bg-ink-900/80 text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:bg-signal/15 hover:text-signal hover:shadow-[0_8px_20px_-8px_rgba(84,214,255,0.5)]"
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

          {/* Right cinematic portrait with subtle cyan rim lighting & atmospheric depth */}
          {showVisual && (
            <div className="animate-fade-up-delay-2 lg:col-span-5">
              {portraitUrl ? (
                <figure className="relative mx-auto max-w-[430px]">
                  {/* Soft atmospheric cyan aura behind portrait */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-4 -z-10 opacity-35 blur-2xl"
                    style={{
                      background:
                        'radial-gradient(65% 65% at 75% 25%, rgba(84,214,255,0.45) 0%, rgba(17,21,28,0) 75%)',
                    }}
                  />

                  {/* Subtle architectural corner markers */}
                  <span aria-hidden="true" className="absolute -left-2 -top-2 h-4 w-4 border-l-2 border-t-2 border-signal/80" />
                  <span aria-hidden="true" className="absolute -bottom-2 -right-2 h-4 w-4 border-b-2 border-r-2 border-signal/80" />

                  <div className="portrait-rim relative overflow-hidden bg-ink-900">
                    <img
                      src={portraitUrl}
                      alt={name}
                      className="aspect-[4/5] w-full object-cover object-top"
                    />
                    {/* Subtle bottom vignette only — preserves natural face, skin & clothing */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(9,11,15,0.82) 0%, rgba(9,11,15,0.2) 55%, transparent 100%)',
                      }}
                    />
                    <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/85">
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-signal signal-pulse" />
                        <span>ISP CORE &amp; ACCESS</span>
                      </span>
                      <span className="text-signal">ONLINE</span>
                    </figcaption>
                  </div>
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
