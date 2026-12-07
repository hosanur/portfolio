import type { Proficiency, Skill, SkillCategory } from '@/lib/types';
import { SectionHeader } from './SectionHeader';

interface SkillsProps {
  index: number;
  categories: (SkillCategory & { skills: Skill[] })[];
}

function proficiencyDot(level: Proficiency | null): string {
  switch (level) {
    case 'Advanced':
      return 'bg-signal';
    case 'Intermediate':
      return 'bg-paper/70';
    case 'Working Knowledge':
      return 'bg-muted/70';
    case 'Currently Learning':
      return 'bg-cyan';
    case 'Familiar':
    default:
      return 'bg-dim';
  }
}

function proficiencyText(level: Proficiency | null): string {
  switch (level) {
    case 'Advanced':
      return 'text-signal';
    case 'Currently Learning':
      return 'text-cyan';
    case 'Intermediate':
      return 'text-muted';
    default:
      return 'text-dim';
  }
}

export function SkillsSection({ index, categories }: SkillsProps) {
  return (
    <section id="skills" className="border-b border-ink-700 bg-ink-950 py-16 sm:py-24">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Technical Specification"
          title="Technical Expertise"
          subtitle="Confirmed technologies, platforms and tools — categorised by operational domain with honest proficiency labels."
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-10 lg:gap-y-10">
          {categories.map((cat, idx) => (
            <div key={cat.id} className="border-t border-ink-700 pt-5">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                    DOMAIN {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-paper">{cat.name}</h3>
                </div>
                {cat.description && (
                  <p className="hidden text-right text-xs text-dim sm:block">{cat.description}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {cat.skills.map((skill) => (
                  <div
                    key={skill.id}
                    title={skill.note || undefined}
                    className="inline-flex items-center gap-2 border border-ink-700 bg-ink-900/80 px-2.5 py-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-signal/60 hover:bg-ink-900"
                  >
                    <span className={`h-1.5 w-1.5 shrink-0 ${proficiencyDot(skill.proficiency)}`} />
                    <span className="text-[13px] font-medium text-paper/95">{skill.name}</span>
                    {skill.proficiency && (
                      <span
                        className={`border-l border-ink-700 pl-2 font-mono text-[10px] uppercase tracking-[0.06em] ${proficiencyText(skill.proficiency)}`}
                      >
                        {skill.proficiency}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
