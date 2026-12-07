import {
  LEARNING_KIND_LABELS,
  LEARNING_STAGE_LABELS,
  type LearningItem,
  type LearningKind,
  type LearningStage,
} from '@/lib/types';
import { SectionHeader } from './SectionHeader';

interface LearningProps {
  index: number;
  items: LearningItem[];
}

const GENERAL_KINDS: LearningKind[] = ['current', 'training', 'lab', 'objective', 'future_cert'];

function stageBadge(stage: LearningStage): string {
  if (stage === 'done') return 'border-cyan/50 bg-cyan/10 text-cyan';
  if (stage === 'in_progress') return 'border-signal/60 bg-signal/10 text-paper';
  return 'border-ink-700 text-dim';
}

export function LearningSection({ index, items }: LearningProps) {
  const generalGroups = GENERAL_KINDS.map((k) => ({
    kind: k,
    label: LEARNING_KIND_LABELS[k],
    items: items.filter((i) => i.kind === k),
  })).filter((g) => g.items.length > 0);

  const nocTrack = items.filter((i) => i.kind === 'roadmap_noc');
  const coreTrack = items.filter((i) => i.kind === 'roadmap_core');

  return (
    <section id="learning" className="border-b border-ink-700 bg-ink-950 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Ongoing Development"
          title="Learning & Career Roadmap"
          subtitle="Active study, lab work and target milestones — maintained separately from completed qualifications."
        />

        {generalGroups.length > 0 && (
          <div className="mb-14 grid gap-px border border-ink-700 bg-ink-700 md:grid-cols-2 lg:grid-cols-3">
            {generalGroups.map((group) => (
              <div key={group.kind} className="bg-ink-950 p-6 sm:p-7">
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-cyan">
                  {group.label}
                </h3>
                <ul className="mt-5 space-y-5">
                  {group.items.map((item) => (
                    <li key={item.id} className="border-t border-ink-800 pt-4 first:border-t-0 first:pt-0">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-paper">{item.title}</span>
                        <span
                          className={`shrink-0 border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${stageBadge(item.stage)}`}
                        >
                          {LEARNING_STAGE_LABELS[item.stage]}
                        </span>
                      </div>
                      {(item.provider || item.target_label) && (
                        <div className="mt-1 font-mono text-[11px] text-dim">
                          {[item.provider, item.target_label].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      {item.description && (
                        <p className="mt-2 text-xs leading-relaxed text-muted">{item.description}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {(nocTrack.length > 0 || coreTrack.length > 0) && (
          <div className="grid gap-8 lg:grid-cols-2">
            {[
              { title: 'NOC Engineering Roadmap', code: 'TRACK 01', list: nocTrack },
              { title: 'Core Network Engineering Roadmap', code: 'TRACK 02', list: coreTrack },
            ]
              .filter((t) => t.list.length > 0)
              .map((track) => (
                <div key={track.code} className="border border-ink-700 bg-ink-900/60 p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-ink-700 pb-4">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal">
                        {track.code}
                      </div>
                      <h3 className="mt-1 font-display text-xl font-semibold text-paper">
                        {track.title}
                      </h3>
                    </div>
                  </div>
                  <ol className="mt-6 space-y-5">
                    {track.list.map((step, i) => (
                      <li key={step.id} className="flex gap-4">
                        <span className="mt-0.5 font-mono text-xs text-dim">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div className="flex-1 border-b border-ink-800 pb-4 last:border-b-0 last:pb-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-paper">{step.title}</span>
                            <span
                              className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${stageBadge(step.stage)}`}
                            >
                              {LEARNING_STAGE_LABELS[step.stage]}
                            </span>
                          </div>
                          {step.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">
                              {step.description}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
