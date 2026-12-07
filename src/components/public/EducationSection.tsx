import type { Education } from '@/lib/types';
import { dateRange, paragraphs } from '@/lib/format';
import { SectionHeader } from './SectionHeader';

interface EducationProps {
  index: number;
  items: Education[];
}

export function EducationSection({ index, items }: EducationProps) {
  return (
    <section id="education" className="border-b border-ink-700 bg-ink-900 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Academic Background"
          title="Education"
        />

        <div className="grid gap-px border border-ink-700 bg-ink-700 md:grid-cols-2">
          {items.map((ed) => {
            const span = dateRange(ed.start_date, ed.end_date, ed.is_current);
            return (
              <article key={ed.id} className="flex flex-col justify-between bg-ink-900 p-7 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-dim">
                    <span>{span || 'Academic record'}</span>
                    {ed.result && <span className="text-cyan">{ed.result}</span>}
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-paper">
                    {ed.degree || ed.institution}
                  </h3>
                  {ed.subject && <p className="mt-1 text-sm text-paper/85">{ed.subject}</p>}
                  {ed.degree && (
                    <p className="mt-2 font-mono text-xs uppercase tracking-[0.1em] text-muted">
                      {ed.institution}
                    </p>
                  )}
                  {ed.description && (
                    <div className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                      {paragraphs(ed.description).map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
