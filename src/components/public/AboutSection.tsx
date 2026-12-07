import type { Profile } from '@/lib/types';
import { paragraphs } from '@/lib/format';
import { publicUrl } from '@/lib/storage';
import { SectionHeader } from './SectionHeader';

interface AboutProps {
  index: number;
  profile: Profile;
}

export function AboutSection({ index, profile }: AboutProps) {
  const photo = publicUrl(profile.photo_path);
  const bioParas = paragraphs(profile.biography);
  const blocks = [
    { label: 'Career Background', content: profile.career_background },
    { label: 'ISP Industry Experience', content: profile.isp_experience },
    { label: 'Technical Interests', content: profile.technical_interests },
    { label: 'Professional Objectives', content: profile.professional_objectives },
  ].filter((b) => b.content.trim().length > 0);

  return (
    <section id="about" className="border-b border-ink-700 bg-ink-950 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Profile & Direction"
          title={profile.about_heading || 'About Me'}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Sticky left editorial rail */}
          <div className="space-y-8 lg:col-span-4">
            {photo && (
              <div className="overflow-hidden border border-ink-700 bg-ink-900">
                <img
                  src={photo}
                  alt={profile.full_name}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover grayscale-[15%] transition duration-500 hover:grayscale-0"
                />
              </div>
            )}

            {profile.career_direction && (
              <div className="border-l-2 border-signal bg-ink-900/70 p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
                  Career Direction
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-paper/90">
                  {profile.career_direction}
                </p>
              </div>
            )}

            {profile.availability_note && (
              <div className="border border-ink-700 p-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                  Availability
                </div>
                <p className="mt-2 text-sm text-muted">{profile.availability_note}</p>
              </div>
            )}
          </div>

          {/* Right editorial narrative */}
          <div className="space-y-10 lg:col-span-8">
            {profile.about_lead && (
              <p className="font-serif text-2xl leading-[1.45] text-paper sm:text-[1.75rem]">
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

            {blocks.length > 0 && (
              <div className="grid gap-px border border-ink-700 bg-ink-700 sm:grid-cols-2">
                {blocks.map((block) => (
                  <div key={block.label} className="bg-ink-950 p-6">
                    <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">
                      {block.label}
                    </h3>
                    <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted">
                      {paragraphs(block.content).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
