import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import { relativeTime } from '@/lib/format';
import { Notice, PageHeader, StatusBadge } from '@/components/admin/AdminUI';
import type { Status } from '@/lib/types';

interface Stats {
  projects: number;
  certificates: number;
  experiences: number;
  published: number;
  drafts: number;
  unreadMessages: number;
}

interface RecentRow {
  entity: string;
  id: string;
  title: string;
  status: Status;
  updated_at: string;
}

const ENTITY_ROUTES: Record<string, string> = {
  experiences: '/admin/experience',
  projects: '/admin/projects',
  certificates: '/admin/certificates',
  education: '/admin/education',
  skills: '/admin/skills',
  skill_categories: '/admin/skills',
  learning_items: '/admin/learning',
  resumes: '/admin/resume',
  social_links: '/admin/socials',
};

export function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<RecentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setErr(null);
      try {
        const [
          proj,
          certs,
          exps,
          edu,
          skills,
          learning,
          resumes,
          msgs,
          rec,
        ] = await Promise.all([
          supabase.from('projects').select('status'),
          supabase.from('certificates').select('status'),
          supabase.from('experiences').select('status'),
          supabase.from('education').select('status'),
          supabase.from('skills').select('status'),
          supabase.from('learning_items').select('status'),
          supabase.from('resumes').select('status'),
          supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
          supabase.from('recent_updates').select('*').order('updated_at', { ascending: false }).limit(12),
        ]);

        const all = [
          ...(proj.data ?? []),
          ...(certs.data ?? []),
          ...(exps.data ?? []),
          ...(edu.data ?? []),
          ...(skills.data ?? []),
          ...(learning.data ?? []),
          ...(resumes.data ?? []),
        ] as { status: Status }[];

        setStats({
          projects: proj.data?.length ?? 0,
          certificates: certs.data?.length ?? 0,
          experiences: exps.data?.length ?? 0,
          published: all.filter((i) => i.status === 'published').length,
          drafts: all.filter((i) => i.status === 'draft').length,
          unreadMessages: msgs.count ?? 0,
        });
        setRecent((rec.data ?? []) as RecentRow[]);
      } catch (e) {
        setErr(errorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        description="Live summary of your portfolio content, publishing status, and recent updates."
      />

      {err && <div className="mb-6"><Notice kind="error" message={err} /></div>}

      {loading || !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse border border-zinc-800 bg-zinc-950" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Total Projects', value: stats.projects, to: '/admin/projects' },
              { label: 'Total Certificates', value: stats.certificates, to: '/admin/certificates' },
              { label: 'Experience Entries', value: stats.experiences, to: '/admin/experience' },
              { label: 'Published Content', value: stats.published, to: `${import.meta.env.BASE_URL}?preview=1`, external: true },
              { label: 'Draft Content', value: stats.drafts, to: '/admin/projects' },
              { label: 'Unread Messages', value: stats.unreadMessages, to: '/admin/contact' },
            ].map((card) => (
              <div key={card.label} className="border border-zinc-800 bg-zinc-950 p-5">
                <div className="text-xs text-zinc-400">{card.label}</div>
                <div className="mt-2 flex items-end justify-between">
                  <span className="text-3xl font-semibold text-zinc-100">{card.value}</span>
                  {card.external ? (
                    <a
                      href={card.to}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-signal hover:underline"
                    >
                      <span>Preview</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <Link to={card.to} className="inline-flex items-center gap-1 text-xs text-signal hover:underline">
                      <span>Manage</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          {stats.unreadMessages > 0 && (
            <div className="mt-6 flex items-center justify-between border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-zinc-100">
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-signal" />
                <span>You have {stats.unreadMessages} unread contact message{stats.unreadMessages > 1 ? 's' : ''}.</span>
              </span>
              <Link to="/admin/contact" className="text-xs font-medium text-signal hover:underline">
                Open Inbox →
              </Link>
            </div>
          )}

          <section className="mt-8 border border-zinc-800 bg-zinc-950">
            <div className="border-b border-zinc-800 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-zinc-200">Recent Updates</h2>
            </div>
            {recent.length === 0 ? (
              <p className="px-5 py-8 text-sm text-zinc-500">No content updates recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-800 text-zinc-500">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">Item</th>
                      <th className="px-5 py-2.5 font-medium">Module</th>
                      <th className="px-5 py-2.5 font-medium">Status</th>
                      <th className="px-5 py-2.5 font-medium text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {recent.map((row) => (
                      <tr key={`${row.entity}-${row.id}`} className="hover:bg-zinc-900/50">
                        <td className="px-5 py-3 font-medium text-zinc-200">
                          <Link to={ENTITY_ROUTES[row.entity] ?? '/admin'} className="hover:text-signal">
                            {row.title}
                          </Link>
                        </td>
                        <td className="px-5 py-3 capitalize text-zinc-400">{row.entity.replace('_', ' ')}</td>
                        <td className="px-5 py-3">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-5 py-3 text-right text-zinc-500">{relativeTime(row.updated_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
