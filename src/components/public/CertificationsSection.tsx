import { useState } from 'react';
import { ExternalLink, FileText, Eye, X } from 'lucide-react';
import type { Certificate } from '@/lib/types';
import { fullDate, safeHref } from '@/lib/format';
import { openDocument, publicUrl } from '@/lib/storage';
import { SectionHeader } from './SectionHeader';

interface CertProps {
  index: number;
  items: Certificate[];
}

export function CertificationsSection({ index, items }: CertProps) {
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleOpenPdf = async (cert: Certificate) => {
    if (!cert.pdf_path || busyId) return;
    setBusyId(cert.id);
    try {
      await openDocument(cert.pdf_path);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section id="certifications" className="border-b border-ink-700 bg-ink-950 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Verified Credentials"
          title="Certifications"
          subtitle="Completed vendor and technical credentials with verification records."
        />

        <div className="divide-y divide-ink-700 border-b border-ink-700">
          {items.map((cert) => {
            const img = publicUrl(cert.image_path);
            const verify = safeHref(cert.verify_url);

            return (
              <article key={cert.id} className="grid gap-6 py-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-3">
                  <div className="font-mono text-xs text-paper">
                    {cert.issue_date ? fullDate(cert.issue_date) : 'Date recorded'}
                  </div>
                  {cert.expiry_date && (
                    <div className="mt-1 font-mono text-[11px] text-dim">
                      Expires {fullDate(cert.expiry_date)}
                    </div>
                  )}
                  {cert.credential_id && (
                    <div className="mt-2 font-mono text-[11px] text-muted">
                      ID: {cert.credential_id}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-6">
                  <h3 className="font-display text-xl font-semibold text-paper">{cert.name}</h3>
                  {cert.issuer && <p className="mt-1 font-mono text-xs uppercase tracking-[0.12em] text-cyan">{cert.issuer}</p>}
                  {cert.description && (
                    <p className="mt-3 text-sm leading-relaxed text-muted">{cert.description}</p>
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-[0.1em]">
                    {img && (
                      <button
                        type="button"
                        onClick={() => setLightbox({ src: img, title: cert.name })}
                        className="inline-flex items-center gap-1.5 text-paper hover:text-signal"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </button>
                    )}
                    {cert.pdf_path && (
                      <button
                        type="button"
                        onClick={() => handleOpenPdf(cert)}
                        disabled={busyId === cert.id}
                        className="inline-flex items-center gap-1.5 text-paper hover:text-signal disabled:opacity-50"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        <span>{busyId === cert.id ? 'Opening…' : 'View PDF'}</span>
                      </button>
                    )}
                    {verify && (
                      <a
                        href={verify}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-muted hover:text-paper"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Verify</span>
                      </a>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-3 lg:flex lg:justify-end">
                  {img && (
                    <button
                      type="button"
                      onClick={() => setLightbox({ src: img, title: cert.name })}
                      className="group block w-full max-w-[200px] overflow-hidden border border-ink-700 bg-ink-900 text-left"
                    >
                      <img
                        src={img}
                        alt={cert.name}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl border border-ink-700 bg-ink-950 p-3"
          >
            <div className="mb-3 flex items-center justify-between gap-4 border-b border-ink-800 pb-2">
              <span className="font-mono text-xs text-paper">{lightbox.title}</span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close preview"
                className="p-1 text-muted hover:text-paper"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img src={lightbox.src} alt={lightbox.title} className="max-h-[78vh] w-auto object-contain" />
          </div>
        </div>
      )}
    </section>
  );
}
