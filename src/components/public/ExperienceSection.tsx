import { MapPin } from 'lucide-react';
import type { Experience } from '@/lib/types';
import { dateRange, paragraphs } from '@/lib/format';
import { publicUrl } from '@/lib/storage';
import { SectionHeader } from './SectionHeader';

interface ExperienceProps {
  index: number;
  items: Experience[];
}

export function ExperienceSection({ index, items }: ExperienceProps) {
  return (
    <section id="experience" className="border-b border-ink-700 bg-ink-900 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Career Timeline"
          title="Professional Experience"
          subtitle="Confirmed roles, operational responsibilities and infrastructure work."
        />

        <ol className="divide-y divide-ink-700 border-b border-ink-700">
          {items.map((exp) => {
            const logo = publicUrl(exp.logo_path);
            const span = dateRange(exp.start_date, exp.end_date, exp.is_current);

            return (
              <li key={exp.id} className="grid gap-6 py-10 lg:grid-cols-12 lg:gap-10">
                {/* Date & metadata rail */}
                <div className="lg:col-span-4">
                  <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em]">
                    <span
                      className={`inline-block h-2 w-2 ${exp.is_current ? 'bg-signal' : 'border border-ink-500 bg-transparent'}`}
                    />
                    <span className={exp.is_current ? 'text-paper' : 'text-muted'}>
                      {span || 'Date unspecified'}
                    </span>
                  </div>

                  {exp.employment_type && (
                    <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                      {exp.employment_type}
                    </div>
                  )}

                  {exp.location && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <MapPin className="h-3.5 w-3.5 text-dim" />
                      <span>{exp.location}</span>
                    </div>
                  )}
                </div>

                {/* Role details */}
                <div className="lg:col-span-8">
                  <div className="flex items-start gap-4">
                    {logo && (
                      <img
                        src={logo}
                        alt={exp.company}
                        loading="lazy"
                        className="h-11 w-11 shrink-0 border border-ink-700 bg-ink-950 object-contain p-1.5"
                      />
                    )}
                    <div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-paper">
                        {exp.designation}
                      </h3>
                      <p className="mt-1 font-mono text-sm text-cyan">{exp.company}</p>
                    </div>
                  </div>

                  {exp.summary && (
                    <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-muted">
                      {paragraphs(exp.summary).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  )}

                  {exp.responsibilities.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                        Responsibilities
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-paper/85">
                        {exp.responsibilities.map((item, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="mt-2 h-px w-3 shrink-0 bg-signal" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {exp.achievements.length > 0 && (
                    <div className="mt-6 border-t border-ink-800 pt-5">
                      <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-cyan">
                        Key Outcomes
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-paper/85">
                        {exp.achievements.map((item, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-cyan" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
