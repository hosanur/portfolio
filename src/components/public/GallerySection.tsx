import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GalleryItem } from '@/lib/types';
import { publicUrl } from '@/lib/storage';
import { fullDate } from '@/lib/format';
import { SectionHeader } from './SectionHeader';

interface GalleryProps {
  index: number;
  items: GalleryItem[];
}

export function GallerySection({ index, items }: GalleryProps) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))];
  const filtered = activeCategory === 'All' ? items : items.filter((i) => i.category === activeCategory);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const current = lightboxIdx !== null ? filtered[lightboxIdx] : null;
  const currentSrc = current ? publicUrl(current.image_path) : null;

  return (
    <section id="gallery" className="border-b border-ink-700/80 bg-ink-950 py-18 sm:py-24">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Field & Project Visuals"
          title="Work Gallery"
          subtitle="Snapshots from ISP network operations, hardware setups, fiber infrastructure and engineering projects."
          right={
            categories.length > 2 ? (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat);
                      setLightboxIdx(null);
                    }}
                    className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                      activeCategory === cat
                        ? 'border-signal bg-signal/15 text-signal'
                        : 'border-ink-700 bg-ink-900/60 text-muted hover:border-ink-600 hover:text-paper'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            ) : undefined
          }
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const src = publicUrl(item.image_path);
            if (!src) return null;

            return (
              <figure
                key={item.id}
                className="group relative flex flex-col overflow-hidden border border-ink-700/90 bg-ink-900/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-signal/60"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  aria-label={`View ${item.title}`}
                  className="relative block aspect-[16/11] w-full overflow-hidden bg-ink-950 text-left"
                >
                  <img
                    src={src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-ink-700/90 bg-ink-950/80 text-paper opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5 text-signal" />
                  </span>
                </button>

                <figcaption className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em]">
                      <span className="text-signal">{item.category || 'Work'}</span>
                      {item.taken_on && <span className="text-dim">{fullDate(item.taken_on)}</span>}
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-paper">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox */}
      {current && currentSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col border border-ink-700 bg-ink-950"
          >
            <div className="flex items-center justify-between gap-4 border-b border-ink-800 px-4 py-3">
              <div className="min-w-0">
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                  {current.category}
                  {current.taken_on ? ` · ${fullDate(current.taken_on)}` : ''}
                </div>
                <div className="truncate font-display text-sm font-semibold text-paper">
                  {current.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {filtered.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length))
                      }
                      aria-label="Previous photo"
                      className="inline-flex h-8 w-8 items-center justify-center border border-ink-700 text-muted hover:border-signal hover:text-paper"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length))}
                      aria-label="Next photo"
                      className="inline-flex h-8 w-8 items-center justify-center border border-ink-700 text-muted hover:border-signal hover:text-paper"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close lightbox"
                  className="inline-flex h-8 w-8 items-center justify-center border border-ink-700 text-muted hover:border-signal hover:text-paper"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden bg-black/50 p-3">
              <img
                src={currentSrc}
                alt={current.title}
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />
            </div>

            {current.caption && (
              <div className="border-t border-ink-800 px-4 py-3 text-xs leading-relaxed text-muted">
                {current.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
