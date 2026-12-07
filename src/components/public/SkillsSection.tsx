import type { Proficiency, Skill, SkillCategory } from '@/lib/types';
import { SectionHeader } from './SectionHeader';

interface SkillsProps {
  index: number;
  categories: (SkillCategory & { skills: Skill[] })[];
}

function proficiencyStyle(level: Proficiency | null): string {
  switch (level) {
    case 'Advanced':
      return 'border-signal/60 bg-signal/10 text-paper';
    case 'Intermediate':
      return 'border-ink-600 bg-ink-850 text-paper';
    case 'Working Knowledge':
      return 'border-ink-700 bg-ink-900 text-muted';
    case 'Currently Learning':
      return 'border-cyan/50 bg-cyan/10 text-cyan';
    case 'Familiar':
    default:
      return 'border-ink-700 text-dim';
  }
}

export function SkillsSection({ index, categories }: SkillsProps) {
  return (
    <section id="skills" className="border-b border-ink-700 bg-ink-950 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Technical Specification"
          title="Technical Expertise"
          subtitle="Confirmed technologies, platforms and tools — categorised by operational domain with honest proficiency labels."
        />

        <div className="divide-y divide-ink-700 border-b border-ink-700">
          {categories.map((cat, idx) => (
            <div key={cat.id} className="grid gap-8 py-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-4">
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                  DOMAIN {String(idx + 1).padStart(2, '0')}
                </div>
                <h3 className="mt-2 font-display text-xl font-semibold text-paper">{cat.name}</h3>
                {cat.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{cat.description}</p>
                )}
              </div>

              <div className="lg:col-span-8">
                <div className="grid gap-px border border-ink-700 bg-ink-700 sm:grid-cols-2">
                  {cat.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex flex-col justify-between gap-2 bg-ink-950 px-5 py-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-medium text-paper">{skill.name}</span>
                        {skill.proficiency && (
                          <span
                            className={`shrink-0 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] ${proficiencyStyle(skill.proficiency)}`}
                          >
                            {skill.proficiency}
                          </span>
                        )}
                      </div>
                      {skill.note && <p className="text-xs leading-relaxed text-dim">{skill.note}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
