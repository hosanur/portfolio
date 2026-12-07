import type { Profile, SiteSettings } from '@/lib/types';
import { paragraphs } from '@/lib/format';
import { publicUrl } from '@/lib/storage';
import { SectionHeader } from './SectionHeader';
import { NetworkTopologyIllustration } from './NetworkTopology';

interface AboutProps {
  index: number;
  profile: Profile;
  settings: SiteSettings | null;
}

export function AboutSection({ index, profile, settings }: AboutProps) {
  const bioParas = paragraphs(profile.biography);
  const aboutImg = publicUrl(settings?.about_image_path);
  const showTopology = settings?.show_topology ?? true;
  const hasRightVisual = Boolean(aboutImg) || showTopology || Boolean(profile.career_direction) || Boolean(profile.availability_note);

  const editorialChapters = [
    { id: 'career-background', tag: 'BACKGROUND', label: 'Career Background', content: profile.career_background },
    { id: 'isp-experience', tag: 'INDUSTRY', label: 'ISP Industry Experience', content: profile.isp_experience },
    { id: 'technical-interests', tag: 'FOCUS', label: 'Technical Interests', content: profile.technical_interests },
    { id: 'objectives', tag: 'DIRECTION', label: 'Professional Objectives', content: profile.professional_objectives },
  ].filter((b) => b.content.trim().length > 0);

  return (
    <section id="about" className="border-b border-ink-700/80 bg-ink-900 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Profile & Infrastructure"
          title={profile.about_heading || 'About Me'}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left editorial column: Lead statement & narrative */}
          <div className={hasRightVisual ? 'space-y-10 lg:col-span-7' : 'space-y-10 lg:col-span-10'}>
            {profile.about_lead && (
              <p className="font-serif text-2xl leading-[1.45] text-paper sm:text-[1.85rem]">
                {profile.about_lead}
              </p>
            )}

            {bioParas.length > 0 && (
              <div className="space-y-4 text-base leading-relaxed text-muted">
                {bioParas.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {editorialChapters.length > 0 && (
              <div className="divide-y divide-ink-700/80 border-y border-ink-700/80">
                {editorialChapters.map((chapter) => (
                  <article key={chapter.id} id={chapter.id} className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6">
                    <div className="sm:col-span-4">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                        {chapter.tag}
                      </div>
                      <h3 className="mt-1 font-display text-base font-semibold text-paper">
                        {chapter.label}
                      </h3>
                    </div>
                    <div className="space-y-2.5 text-sm leading-relaxed text-muted sm:col-span-8">
                      {paragraphs(chapter.content).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Custom About Image OR Network Topology Schematic + Career Direction */}
          {hasRightVisual && (
            <div className="space-y-6 lg:col-span-5">
              {aboutImg ? (
                <figure className="overflow-hidden border border-ink-700/90 bg-ink-950 p-3">
                  <img
                    src={aboutImg}
                    alt={profile.about_heading || 'Network infrastructure'}
                    loading="lazy"
                    className="h-auto w-full object-cover"
                  />
                </figure>
              ) : showTopology ? (
                <NetworkTopologyIllustration />
              ) : null}

              {profile.career_direction && (
                <div className="border-l-2 border-signal bg-ink-950/90 p-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                    Career Trajectory
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-paper/90">
                    {profile.career_direction}
                  </p>
                </div>
              )}

              {profile.availability_note && (
                <div className="border border-ink-700/80 bg-ink-950/70 p-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                    Availability
                  </div>
                  <p className="mt-2 text-sm text-muted">{profile.availability_note}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
