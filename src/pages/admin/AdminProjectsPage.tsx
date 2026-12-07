import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import {
  PROJECT_STATUS_LABELS,
  type Project,
  type ProjectImage,
  type ProjectStatus,
  type Status,
} from '@/lib/types';
import { slugify } from '@/lib/format';
import { publicUrl, uploadFile } from '@/lib/storage';
import {
  ConfirmDialog,
  EmptyState,
  Field,
  FileUploadField,
  Notice,
  PageHeader,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
} from '@/components/admin/AdminUI';

interface FormState {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  cover_path: string | null;
  techText: string;
  category: string;
  github_url: string;
  demo_url: string;
  project_status: ProjectStatus;
  is_featured: boolean;
  status: Status;
  gallery: ProjectImage[];
}

const EMPTY: FormState = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  cover_path: null,
  techText: '',
  category: '',
  github_url: '',
  demo_url: '',
  project_status: 'in_progress',
  is_featured: false,
  status: 'draft',
  gallery: [],
};

export function AdminProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [toDelete, setToDelete] = useState<Project | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*, project_images(*)')
        .order('sort_order')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setItems(
        ((data ?? []) as Project[]).map((p) => ({
          ...p,
          project_images: [...(p.project_images ?? [])].sort((a, b) => a.sort_order - b.sort_order),
        })),
      );
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (p: Project) =>
    setEditing({
      id: p.id,
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      description: p.description,
      cover_path: p.cover_path,
      techText: p.tech_stack.join(', '),
      category: p.category,
      github_url: p.github_url,
      demo_url: p.demo_url,
      project_status: p.project_status,
      is_featured: p.is_featured,
      status: p.status,
      gallery: p.project_images ?? [],
    });

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);
    try {
      const slug = slugify(editing.slug || editing.title);
      if (!slug) throw new Error('Please provide a valid title or URL slug.');
      const payload = {
        title: editing.title.trim(),
        slug,
        summary: editing.summary.trim(),
        description: editing.description.trim(),
        cover_path: editing.cover_path,
        tech_stack: editing.techText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        category: editing.category.trim(),
        github_url: editing.github_url.trim(),
        demo_url: editing.demo_url.trim(),
        project_status: editing.project_status,
        is_featured: editing.is_featured,
        status: editing.status,
      };
      let projectId = editing.id;
      if (projectId) {
        const { error } = await supabase.from('projects').update(payload).eq('id', projectId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert({ ...payload, sort_order: items.length + 1 })
          .select('id')
          .single();
        if (error) throw error;
        projectId = data.id;
      }

      // Sync gallery images
      if (projectId) {
        const { error: delErr } = await supabase.from('project_images').delete().eq('project_id', projectId);
        if (delErr) throw delErr;
        if (editing.gallery.length > 0) {
          const rows = editing.gallery.map((g, i) => ({
            project_id: projectId!,
            path: g.path,
            caption: g.caption,
            sort_order: i + 1,
          }));
          const { error: insErr } = await supabase.from('project_images').insert(rows);
          if (insErr) throw insErr;
        }
      }

      setEditing(null);
      setMsg({ kind: 'success', text: 'Project saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || !editing) return;
    setGalleryUploading(true);
    setMsg(null);
    try {
      const added: ProjectImage[] = [];
      for (const file of Array.from(files)) {
        const item = await uploadFile(file, { folder: 'projects/gallery', accept: 'image' });
        added.push({
          id: crypto.randomUUID(),
          project_id: editing.id ?? '',
          path: item.path,
          caption: '',
          sort_order: editing.gallery.length + added.length + 1,
        });
      }
      setEditing({ ...editing, gallery: [...editing.gallery, ...added] });
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setGalleryUploading(false);
      if (galleryRef.current) galleryRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('projects').delete().eq('id', toDelete.id);
      if (error) throw error;
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Project deleted.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (p: Project) => {
    const { error } = await supabase.from('projects').update({ is_featured: !p.is_featured }).eq('id', p.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const quickStatus = async (p: Project, status: Status) => {
    const { error } = await supabase.from('projects').update({ status }).eq('id', p.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
    const { error } = await supabase.rpc('reorder_items', {
      p_table: 'projects',
      p_ids: next.map((i) => i.id),
    });
    if (error) setMsg({ kind: 'error', text: errorMessage(error) });
  };

  const filtered = items.filter((p) => {
    if (filter !== 'all' && p.status !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.title} ${p.category} ${p.tech_stack.join(' ')}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Projects Management"
        description="Draft project ideas stay private until you review, complete, and publish them."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-5 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              {editing.id ? 'Edit Project' : 'Create Project'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project Title" required>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({ ...editing, title, slug: editing.id ? editing.slug : slugify(title) });
                }}
                className={inputCls}
              />
            </Field>
            <Field label="URL Slug" required hint="Lowercase letters, numbers, and hyphens.">
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                className={inputCls}
              />
            </Field>
            <Field label="Category">
              <input
                type="text"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                placeholder="Tooling, Monitoring, Fiber, Automation…"
                className={inputCls}
              />
            </Field>
            <Field label="Technology Stack" hint="Comma-separated (e.g. Python, MikroTik API, Zabbix).">
              <input
                type="text"
                value={editing.techText}
                onChange={(e) => setEditing({ ...editing, techText: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="GitHub Repository URL">
              <input
                type="url"
                value={editing.github_url}
                onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className={inputCls}
              />
            </Field>
            <Field label="Live Demo URL">
              <input
                type="url"
                value={editing.demo_url}
                onChange={(e) => setEditing({ ...editing, demo_url: e.target.value })}
                placeholder="https://..."
                className={inputCls}
              />
            </Field>
            <Field label="Project Stage">
              <select
                value={editing.project_status}
                onChange={(e) => setEditing({ ...editing, project_status: e.target.value as ProjectStatus })}
                className={inputCls}
              >
                {Object.entries(PROJECT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="Publish Status">
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })}
                className={inputCls}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={editing.is_featured}
              onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
            />
            <span>Feature this project prominently on the homepage</span>
          </label>

          <Field label="Short Description">
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className={inputCls}
            />
          </Field>

          <Field label="Detailed Explanation" hint="Full write-up shown on the project detail page.">
            <textarea
              rows={6}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className={inputCls}
            />
          </Field>

          <FileUploadField
            label="Cover Image"
            folder="projects/covers"
            accept="image"
            value={editing.cover_path}
            onChange={(path) => setEditing({ ...editing, cover_path: path })}
          />

          {/* Multi-image gallery */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-300">Image Gallery</span>
              <input
                ref={galleryRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleGalleryUpload(e.target.files)}
                className="hidden"
              />
              <button
                type="button"
                disabled={galleryUploading}
                onClick={() => galleryRef.current?.click()}
                className={btnSecondary}
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{galleryUploading ? 'Uploading…' : 'Add gallery images'}</span>
              </button>
            </div>

            {editing.gallery.length > 0 && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {editing.gallery.map((img, i) => (
                  <div key={img.id} className="border border-zinc-800 bg-zinc-900 p-2.5 space-y-2">
                    <img
                      src={publicUrl(img.path) ?? ''}
                      alt={img.caption}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <input
                      type="text"
                      value={img.caption}
                      onChange={(e) => {
                        const next = [...editing.gallery];
                        next[i] = { ...img, caption: e.target.value };
                        setEditing({ ...editing, gallery: next });
                      }}
                      placeholder="Caption (optional)"
                      className="w-full border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-200"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({ ...editing, gallery: editing.gallery.filter((x) => x.id !== img.id) })
                      }
                      className="text-[11px] text-red-400 hover:underline"
                    >
                      Remove image
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects…"
          className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'all' | Status)}
          className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading projects…</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching projects"
          description="Create a new project or adjust your search filter."
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((p) => {
                const realIdx = items.findIndex((x) => x.id === p.id);
                return (
                  <tr key={p.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 font-medium text-zinc-100">
                        <span>{p.title}</span>
                        {p.is_featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
                      </div>
                      <div className="text-zinc-500">{p.category || 'Uncategorized'}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{PROJECT_STATUS_LABELS[p.project_status]}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => move(realIdx, -1)}
                          disabled={realIdx === 0}
                          aria-label="Move up"
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(realIdx, 1)}
                          disabled={realIdx === items.length - 1}
                          aria-label="Move down"
                          className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(p)}
                          title={p.is_featured ? 'Unfeature' : 'Feature'}
                          className="p-1.5 text-zinc-400 hover:text-amber-300"
                        >
                          <Star className={`h-3.5 w-3.5 ${p.is_featured ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                        <a
                          href={`${import.meta.env.BASE_URL}projects/${p.slug}?preview=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Preview"
                          className="p-1.5 text-zinc-400 hover:text-white"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => quickStatus(p, p.status === 'published' ? 'unpublished' : 'published')}
                          className={btnSecondary}
                        >
                          {p.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => openEdit(p)} className={btnSecondary}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setToDelete(p)} className={btnDanger}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete project?"
        description={`This will permanently delete "${toDelete?.title}" and its gallery entries.`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
