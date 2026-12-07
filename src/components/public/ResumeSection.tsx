import { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import type { Resume } from '@/lib/types';
import { fullDate } from '@/lib/format';
import { formatBytes, openDocument } from '@/lib/storage';
import { SectionHeader } from './SectionHeader';

interface ResumeProps {
  index: number;
  resume: Resume;
}

export function ResumeSection({ index, resume }: ResumeProps) {
  const [busy, setBusy] = useState<'view' | 'download' | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleOpen = async (mode: 'view' | 'download') => {
    if (busy) return;
    setBusy(mode);
    setErr(null);
    try {
      await openDocument(resume.file_path, mode === 'download' ? resume.file_name : undefined);
    } catch {
      setErr('Unable to open CV document right now. Please try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <section id="resume" className="border-b border-ink-700/80 bg-ink-950 py-16 sm:py-24">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Curriculum Vitae"
          title="Resume"
          subtitle="Always synced with the latest published PDF document."
        />

        <div className="grid gap-6 border border-ink-700/90 bg-ink-900/70 p-6 sm:p-8 lg:grid-cols-12 lg:items-center">
          <div className="flex items-start gap-4 lg:col-span-7">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-signal/40 bg-signal/10 text-signal">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-paper">{resume.title}</h3>
              <p className="mt-1.5 font-mono text-xs text-muted">
                {resume.file_name} · {formatBytes(resume.file_size)} · Updated {fullDate(resume.uploaded_on)}
              </p>
              {err && <p className="mt-2 font-mono text-xs text-red-400">{err}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => handleOpen('view')}
              disabled={busy !== null}
              className="inline-flex items-center gap-2 border border-ink-600 bg-ink-950 px-5 py-3 font-mono text-xs uppercase tracking-[0.12em] text-paper transition-colors hover:border-signal hover:text-signal disabled:opacity-60"
            >
              <Eye className="h-4 w-4" />
              <span>{busy === 'view' ? 'Opening…' : 'Preview PDF'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpen('download')}
              disabled={busy !== null}
              className="inline-flex items-center gap-2 bg-signal px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-950 transition-all hover:bg-paper disabled:opacity-60"
            >
              <Download className="h-4 w-4" />
              <span>{busy === 'download' ? 'Preparing…' : 'Download CV'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
