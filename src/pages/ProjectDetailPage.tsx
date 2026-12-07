import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ExternalLink, Github, X } from 'lucide-react';
import { loadProject } from '@/lib/content';
import { PROJECT_STATUS_LABELS, type Project } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { isConfigured, errorMessage } from '@/lib/supabase';
import { publicUrl } from '@/lib/storage';
import { paragraphs, safeHref } from '@/lib/format';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [params] = useSearchParams();
  const { isAdmin, loading: authLoading } = useAuth();
  const preview = params.get('preview') === '1' && isAdmin;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; caption: string } | null>(null);

  useEffect(() => {
    if (!slug || !isConfigured) {
      setLoading(false);
      return;
    }
    if (params.get('preview') === '1' && authLoading) return;
    setLoading(true);
    loadProject(slug, preview)
      .then((p) => setProject(p))
      .catch((e) => setErr(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [slug, preview, authLoading, params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-ink-900 px-5 py-20 text-paper sm:px-8">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="h-4 w-32 animate-pulse bg-ink-800" />
          <div className="h-12 w-2/3 animate-pulse bg-ink-800" />
        </div>
      </div>
    );
  }

  if (err || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-900 px-5 text-paper">
        <div className="max-w-md border border-ink-700 bg-ink-950 p-8">
          <div className="font-mono text-xs uppercase tracking-[0.14em] text-dim">Project</div>
          <h1 className="mt-2 font-display text-2xl font-semibold">
            {err ? 'Error loading project' : 'Project not found'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {err || 'This project may be unpublished or moved.'}
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 bg-paper px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-ink-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to portfolio</span>
          </Link>
        </div>
      </div>
    );
  }

  const cover = publicUrl(project.cover_path);
  const gh = safeHref(project.github_url);
  const demo = safeHref(project.demo_url);
  const bodyParas = paragraphs(project.description);

  return (
    <div className="min-h-screen bg-ink-900 text-paper">
      <Helmet>
        <title>{project.title} — Hosenur Jaman Jony</title>
        {project.summary && <meta name="description" content={project.summary} />}
      </Helmet>

      <header className="border-b border-ink-700 bg-ink-950">
        <div className="mx-auto flex h-16 max-w-frame items-center justify-between px-5 sm:px-8">
          <Link
            to={preview ? '/?preview=1#projects' : '/#projects'}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted hover:text-paper"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Projects</span>
          </Link>
          <span className="font-mono text-xs text-dim">/{project.slug}</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-dim">
          {project.category && <span className="text-cyan">{project.category}</span>}
          <span>{PROJECT_STATUS_LABELS[project.project_status]}</span>
          {project.status !== 'published' && (
            <span className="border border-cyan/50 px-2 py-0.5 text-cyan">{project.status}</span>
          )}
        </div>

        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-paper sm:text-5xl">
          {project.title}
        </h1>

        {project.summary && (
          <p className="mt-5 font-serif text-xl leading-relaxed text-paper/90 sm:text-2xl">
            {project.summary}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-4 border-y border-ink-700 py-5">
          {gh && (
            <a
              href={gh}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-paper px-4 py-2 font-mono text-xs font-medium uppercase tracking-[0.1em] text-ink-950 hover:bg-signal hover:text-paper"
            >
              <Github className="h-3.5 w-3.5" />
              <span>GitHub Repository</span>
            </a>
          )}
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-ink-600 px-4 py-2 font-mono text-xs uppercase tracking-[0.1em] text-paper hover:border-signal hover:text-signal"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Live Demo</span>
            </a>
          )}
          {project.tech_stack.length > 0 && (
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              {project.tech_stack.map((t) => (
                <span key={t} className="border border-ink-700 bg-ink-950 px-2.5 py-1 font-mono text-[11px] text-muted">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>

        {cover && (
          <div className="mt-10 overflow-hidden border border-ink-700 bg-ink-950">
            <img src={cover} alt={project.title} className="w-full object-cover" />
          </div>
        )}

        {bodyParas.length > 0 && (
          <div className="mt-10 space-y-5 text-base leading-relaxed text-muted">
            {bodyParas.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        )}

        {project.project_images && project.project_images.length > 0 && (
          <section className="mt-14 border-t border-ink-700 pt-10">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-dim">Gallery</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {project.project_images.map((img) => {
                const src = publicUrl(img.path);
                if (!src) return null;
                return (
                  <figure key={img.id} className="border border-ink-700 bg-ink-950">
                    <button
                      type="button"
                      onClick={() => setLightbox({ src, caption: img.caption || project.title })}
                      className="block w-full overflow-hidden"
                    >
                      <img
                        src={src}
                        alt={img.caption || project.title}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover transition duration-300 hover:scale-[1.02]"
                      />
                    </button>
                    {img.caption && (
                      <figcaption className="border-t border-ink-800 px-4 py-2.5 font-mono text-xs text-muted">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        >
          <div onClick={(e) => e.stopPropagation()} className="max-w-5xl border border-ink-700 bg-ink-950 p-3">
            <div className="mb-2 flex items-center justify-between gap-4 border-b border-ink-800 pb-2">
              <span className="font-mono text-xs text-muted">{lightbox.caption}</span>
              <button type="button" onClick={() => setLightbox(null)} aria-label="Close" className="text-muted hover:text-paper">
                <X className="h-4 w-4" />
              </button>
            </div>
            <img src={lightbox.src} alt={lightbox.caption} className="max-h-[80vh] w-auto object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
