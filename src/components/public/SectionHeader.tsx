import type { ReactNode } from 'react';
import { pad } from '@/lib/format';

interface SectionHeaderProps {
  index: number;
  eyebrow: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function SectionHeader({ index, eyebrow, title, subtitle, right }: SectionHeaderProps) {
  return (
    <div className="mb-12 grid gap-6 border-b border-ink-700/80 pb-8 lg:grid-cols-12 lg:items-end">
      <div className="lg:col-span-8">
        <div className="mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
          <span className="text-signal">{pad(index)}</span>
          <span className="h-px w-6 bg-signal/50" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight text-paper sm:text-5xl">
          {title}
        </h2>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {right && <div className="lg:col-span-4 lg:flex lg:justify-end">{right}</div>}
    </div>
  );
}
