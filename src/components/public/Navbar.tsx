import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Download } from 'lucide-react';
import { DEFAULT_NAV_LABELS, type Profile, type Resume, type SectionKey, type SiteSettings } from '@/lib/types';
import { openDocument } from '@/lib/storage';

interface NavbarProps {
  profile: Profile | null;
  settings: SiteSettings | null;
  visibleSections: SectionKey[];
  resume: Resume | null;
}

export function Navbar({ profile, settings, visibleSections, resume }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [cvBusy, setCvBusy] = useState(false);

  const brand = settings?.site_title || profile?.full_name || 'Hosenur Jaman Jony';
  const labels = { ...DEFAULT_NAV_LABELS, ...(settings?.nav_labels ?? {}) };

  const handleCv = async () => {
    if (!resume || cvBusy) return;
    setCvBusy(true);
    try {
      await openDocument(resume.file_path, resume.file_name);
    } finally {
      setCvBusy(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/80 bg-ink-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-frame items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className="group flex items-center gap-3 text-sm font-semibold tracking-tight text-paper"
        >
          <span className="relative flex h-8 w-8 items-center justify-center border border-ink-700 bg-ink-900 font-mono text-xs text-paper transition-colors group-hover:border-signal group-hover:text-signal">
            HJ
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 bg-signal" />
          </span>
          <span className="hidden sm:inline">{brand}</span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {visibleSections.map((key) => (
            <a
              key={key}
              href={`#${key}`}
              className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-signal"
            >
              {labels[key]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {resume && (
            <button
              type="button"
              onClick={handleCv}
              disabled={cvBusy}
              className="hidden items-center gap-2 border border-ink-700 bg-ink-900/70 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper transition-all hover:border-signal hover:text-signal sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              {cvBusy ? 'Opening…' : 'CV'}
            </button>
          )}
          <a
            href="#contact"
            className="hidden border border-signal/80 bg-signal/10 px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal transition-all hover:bg-signal hover:text-ink-950 sm:inline-flex"
          >
            {settings?.hero_cta_contact || 'Contact'}
          </a>
          <button
            type="button"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center border border-ink-700 text-paper hover:border-signal lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink-700 bg-ink-950 px-5 py-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-ink-800">
            {visibleSections.map((key, idx) => (
              <a
                key={key}
                href={`#${key}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-3 font-mono text-xs uppercase tracking-[0.14em] text-muted hover:text-signal"
              >
                <span>{labels[key]}</span>
                <span className="text-dim">{String(idx + 1).padStart(2, '0')}</span>
              </a>
            ))}
          </nav>
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-ink-800 pt-4">
            {resume && (
              <button
                type="button"
                onClick={handleCv}
                className="inline-flex items-center gap-2 border border-ink-700 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.1em] text-paper"
              >
                <Download className="h-3.5 w-3.5" />
                {settings?.hero_cta_cv || 'Download CV'}
              </button>
            )}
            <Link to="/admin" className="ml-auto font-mono text-xs text-dim hover:text-signal">
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
