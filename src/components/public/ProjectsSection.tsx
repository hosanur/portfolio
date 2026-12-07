import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { PROJECT_STATUS_LABELS, type Project } from '@/lib/types';
import { publicUrl } from '@/lib/storage';
import { safeHref } from '@/lib/format';
import { SectionHeader } from './SectionHeader';

interface ProjectsProps {
  index: number;
  items: Project[];
  preview?: boolean;
}

export function ProjectsSection({ index, items, preview }: ProjectsProps) {
  const featured = items.filter((p) => p.is_featured);
  const rest = items.filter((p) => !p.is_featured);
  const suffix = preview ? '?preview=1' : '';

  return (
    <section id="projects" className="border-b border-ink-700 bg-ink-900 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Selected Engineering Work"
          title="Projects"
          subtitle="Tools, utilities and network infrastructure experiments built for real operational workflows."
        />

        {/* Featured editorial case studies */}
        {featured.length > 0 && (
          <div className="space-y-12">
            {featured.map((project, idx) => {
              const cover = publicUrl(project.cover_path);
              const gh = safeHref(project.github_url);
              const demo = safeHref(project.demo_url);

              return (
                <article
                  key={project.id}
                  className="grid gap-8 border border-ink-700 bg-ink-950 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                >
                  <div className={idx % 2 === 1 ? 'lg:order-2 lg:col-span-6' : 'lg:col-span-6'}>
                    <Link to={`/projects/${project.slug}${suffix}`} className="group block overflow-hidden border border-ink-700 bg-ink-900">
                      {cover ? (
                        <img
                          src={cover}
                          alt={project.title}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex aspect-[16/10] w-full flex-col justify-between p-6 tech-grid-bg">
                          <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                            <span>{project.category || 'Engineering'}</span>
                            <span className="text-signal">FEATURED</span>
                          </div>
                          <div className="font-mono text-sm text-muted">/{project.slug}</div>
                        </div>
                      )}
                    </Link>
                  </div>

                  <div className={idx % 2 === 1 ? 'lg:order-1 lg:col-span-6' : 'lg:col-span-6'}>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                      {project.category && <span className="text-cyan">{project.category}</span>}
                      <span>{PROJECT_STATUS_LABELS[project.project_status]}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
                      <Link to={`/projects/${project.slug}${suffix}`} className="hover:text-signal">
                        {project.title}
                      </Link>
                    </h3>

                    {project.summary && (
                      <p className="mt-4 text-base leading-relaxed text-muted">{project.summary}</p>
                    )}

                    {project.tech_stack.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2">
                        {project.tech_stack.map((tech) => (
                          <li
                            key={tech}
                            className="border border-ink-700 bg-ink-900 px-2.5 py-1 font-mono text-[11px] text-paper/85"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-ink-800 pt-5 font-mono text-xs uppercase tracking-[0.12em]">
                      <Link
                        to={`/projects/${project.slug}${suffix}`}
                        className="inline-flex items-center gap-1.5 text-paper hover:text-signal"
                      >
                        <span>View details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      {gh && (
                        <a
                          href={gh}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-muted hover:text-paper"
                        >
                          <Github className="h-3.5 w-3.5" />
                          <span>Source</span>
                        </a>
                      )}
                      {demo && (
                        <a
                          href={demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-muted hover:text-paper"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Architectural index list for remaining projects */}
        {rest.length > 0 && (
          <div className={featured.length > 0 ? 'mt-14' : ''}>
            {featured.length > 0 && (
              <div className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-dim">
                Project Index
              </div>
            )}
            <div className="divide-y divide-ink-700 border-y border-ink-700">
              {rest.map((project) => {
                const gh = safeHref(project.github_url);
                const demo = safeHref(project.demo_url);
                return (
                  <article
                    key={project.id}
                    className="grid gap-4 py-6 transition-colors hover:bg-ink-950/60 sm:px-3 lg:grid-cols-12 lg:items-center"
                  >
                    <div className="lg:col-span-4">
                      <Link
                        to={`/projects/${project.slug}${suffix}`}
                        className="font-display text-lg font-semibold text-paper hover:text-signal"
                      >
                        {project.title}
                      </Link>
                      <div className="mt-1 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                        {project.category && <span className="text-cyan">{project.category}</span>}
                        <span>{PROJECT_STATUS_LABELS[project.project_status]}</span>
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-sm leading-relaxed text-muted">{project.summary}</p>
                      {project.tech_stack.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-dim">
                          {project.tech_stack.map((t) => (
                            <span key={t}>{t}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-[0.1em] lg:col-span-3 lg:justify-end">
                      <Link
                        to={`/projects/${project.slug}${suffix}`}
                        className="inline-flex items-center gap-1 text-paper hover:text-signal"
                      >
                        <span>Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      {gh && (
                        <a
                          href={gh}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-paper"
                          aria-label={`${project.title} GitHub repository`}
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      {demo && (
                        <a
                          href={demo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-paper"
                          aria-label={`${project.title} live demo`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
