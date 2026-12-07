import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { GalleryItem, Status } from '@/lib/types';
import { publicUrl, uploadFile } from '@/lib/storage';
import { fullDate } from '@/lib/format';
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
  caption: string;
  category: string;
  image_path: string | null;
  taken_on: string;
  status: Status;
}

const EMPTY: FormState = {
  title: '',
  caption: '',
  category: 'Field Work',
  image_path: null,
  taken_on: '',
  status: 'published',
};

const SUGGESTED_CATEGORIES = ['Field Work', 'OLT / Fiber', 'Rack & Hardware', 'Projects', 'Lab Setup', 'Monitoring'];

export function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [toDelete, setToDelete] = useState<GalleryItem | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const bulkRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('gallery_items')
        .select('*')
        .order('sort_order')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setItems((data ?? []) as GalleryItem[]);
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.image_path) return setMsg({ kind: 'error', text: 'Please upload a photo.' });
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        title: editing.title.trim(),
        caption: editing.caption.trim(),
        category: editing.category.trim() || 'Field Work',
        image_path: editing.image_path,
        taken_on: editing.taken_on || null,
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('gallery_items').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('gallery_items')
          .insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Gallery item saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBulkBusy(true);
    setMsg(null);
    try {
      let order = items.length;
      for (const file of Array.from(files)) {
        const uploaded = await uploadFile(file, { folder: 'gallery', accept: 'image' });
        const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Work Photo';
        order += 1;
        const { error } = await supabase.from('gallery_items').insert({
          title,
          category: 'Field Work',
          image_path: uploaded.path,
          status: 'draft',
          sort_order: order,
        });
        if (error) throw error;
      }
      setMsg({
        kind: 'success',
        text: `Uploaded ${files.length} photo${files.length > 1 ? 's' : ''} as Draft. Edit captions and click Publish when ready.`,
      });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setBulkBusy(false);
      if (bulkRef.current) bulkRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('gallery_items').delete().eq('id', toDelete.id);
      if (error) throw error;
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Gallery photo deleted.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (item: GalleryItem, status: Status) => {
    const { error } = await supabase.from('gallery_items').update({ status }).eq('id', item.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= items.length) return;
    const next = [...items];
    [next[idx], next[t]] = [next[t], next[idx]];
    setItems(next);
    const { error } = await supabase.rpc('reorder_items', {
      p_table: 'gallery_items',
      p_ids: next.map((i) => i.id),
    });
    if (error) setMsg({ kind: 'error', text: errorMessage(error) });
  };

  const filtered = items.filter((item) => {
    if (filter !== 'all' && item.status !== filter) return false;
    const q = search.trim().toLowerCase();
    return !q || `${item.title} ${item.category} ${item.caption}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Work & Project Gallery"
        description="Upload photos of your ISP operations, OLT/fiber work, racks, lab setups, and projects."
        actions={
          <>
            <input
              ref={bulkRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleBulkUpload(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => bulkRef.current?.click()}
              className={btnSecondary}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{bulkBusy ? 'Uploading…' : 'Bulk Upload Photos'}</span>
            </button>
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Photo</span>
            </button>
          </>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-4 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              {editing.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <FileUploadField
            label="Photo"
            folder="gallery"
            accept="image"
            value={editing.image_path}
            onChange={(path) => setEditing({ ...editing, image_path: path })}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g., GPON OLT Rack Patching"
                className={inputCls}
              />
            </Field>
            <Field label="Category" hint="Used for filter tabs on the public Gallery.">
              <input
                type="text"
                list="gallery-categories"
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className={inputCls}
              />
              <datalist id="gallery-categories">
                {SUGGESTED_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Date (optional)">
              <input
                type="date"
                value={editing.taken_on}
                onChange={(e) => setEditing({ ...editing, taken_on: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Publish Status">
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })}
                className={inputCls}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>

          <Field label="Caption / Description (optional)">
            <textarea
              rows={3}
              value={editing.caption}
              onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              placeholder="Briefly describe what is shown in this photo…"
              className={inputCls}
            />
          </Field>

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save Photo'}
            </button>
          </div>
        </form>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search photos…"
          className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'all' | Status)}
          className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
        >
          <option value="all">All statuses ({items.length})</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading gallery…</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No gallery photos yet"
          description="Upload photos of your network work, fiber setups, or projects to showcase them on your public portfolio."
          action={
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Photo</span>
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const realIdx = items.findIndex((x) => x.id === item.id);
            const src = publicUrl(item.image_path);
            return (
              <div key={item.id} className="flex flex-col justify-between border border-zinc-800 bg-zinc-950">
                <div>
                  <div className="aspect-[16/10] overflow-hidden border-b border-zinc-800 bg-zinc-900">
                    {src && <img src={src} alt={item.title} loading="lazy" className="h-full w-full object-cover" />}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-signal">{item.category}</span>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="mt-1.5 text-sm font-medium text-zinc-100">{item.title}</div>
                    {item.taken_on && <div className="mt-0.5 text-[11px] text-zinc-500">{fullDate(item.taken_on)}</div>}
                    {item.caption && <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">{item.caption}</p>}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-1.5 border-t border-zinc-800 px-3 py-2.5">
                  <div className="flex items-center gap-1">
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
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => quickStatus(item, item.status === 'published' ? 'unpublished' : 'published')}
                      className={btnSecondary}
                    >
                      {item.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          id: item.id,
                          title: item.title,
                          caption: item.caption,
                          category: item.category,
                          image_path: item.image_path,
                          taken_on: item.taken_on ?? '',
                          status: item.status,
                        })
                      }
                      className={btnSecondary}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setToDelete(item)} className={btnDanger}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete gallery photo?"
        description={`Remove "${toDelete?.title}" from the gallery?`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
