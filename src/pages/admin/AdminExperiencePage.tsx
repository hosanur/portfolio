import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Experience, Status } from '@/lib/types';
import { dateRange } from '@/lib/format';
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
  company: string;
  designation: string;
  employment_type: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  summary: string;
  responsibilitiesText: string;
  achievementsText: string;
  logo_path: string | null;
  status: Status;
}

const EMPTY: FormState = {
  company: '',
  designation: '',
  employment_type: 'Full-time',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  summary: '',
  responsibilitiesText: '',
  achievementsText: '',
  logo_path: null,
  status: 'draft',
};

export function AdminExperiencePage() {
  const [items, setItems] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Experience | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('experiences')
        .select('*')
        .order('sort_order')
        .order('start_date', { ascending: false });
      if (error) throw error;
      setItems((data ?? []) as Experience[]);
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEdit = (exp: Experience) =>
    setEditing({
      id: exp.id,
      company: exp.company,
      designation: exp.designation,
      employment_type: exp.employment_type,
      location: exp.location,
      start_date: exp.start_date ?? '',
      end_date: exp.end_date ?? '',
      is_current: exp.is_current,
      summary: exp.summary,
      responsibilitiesText: exp.responsibilities.join('\n'),
      achievementsText: exp.achievements.join('\n'),
      logo_path: exp.logo_path,
      status: exp.status,
    });

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        company: editing.company.trim(),
        designation: editing.designation.trim(),
        employment_type: editing.employment_type.trim(),
        location: editing.location.trim(),
        start_date: editing.start_date || null,
        end_date: editing.is_current ? null : editing.end_date || null,
        is_current: editing.is_current,
        summary: editing.summary.trim(),
        responsibilities: editing.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        achievements: editing.achievementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        logo_path: editing.logo_path,
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('experiences').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('experiences')
          .insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Experience saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('experiences').delete().eq('id', toDelete.id);
      if (error) throw error;
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Experience deleted.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
    const { error } = await supabase.rpc('reorder_items', {
      p_table: 'experiences',
      p_ids: next.map((i) => i.id),
    });
    if (error) setMsg({ kind: 'error', text: errorMessage(error) });
  };

  const quickStatus = async (item: Experience, status: Status) => {
    const { error } = await supabase.from('experiences').update({ status }).eq('id', item.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const filtered = items.filter((i) => {
    if (filter !== 'all' && i.status !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${i.company} ${i.designation} ${i.location}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Experience Management"
        description="Add confirmed employment history, roles, responsibilities and company logos."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Experience</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-5 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              {editing.id ? 'Edit Experience' : 'New Experience'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company Name" required>
              <input
                type="text"
                required
                value={editing.company}
                onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Job Designation" required>
              <input
                type="text"
                required
                value={editing.designation}
                onChange={(e) => setEditing({ ...editing, designation: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Employment Type">
              <input
                type="text"
                value={editing.employment_type}
                onChange={(e) => setEditing({ ...editing, employment_type: e.target.value })}
                placeholder="Full-time, Contract, Internship…"
                className={inputCls}
              />
            </Field>
            <Field label="Location">
              <input
                type="text"
                value={editing.location}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Start Date">
              <input
                type="date"
                value={editing.start_date}
                onChange={(e) => setEditing({ ...editing, start_date: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="End Date">
              <input
                type="date"
                disabled={editing.is_current}
                value={editing.is_current ? '' : editing.end_date}
                onChange={(e) => setEditing({ ...editing, end_date: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={editing.is_current}
                onChange={(e) => setEditing({ ...editing, is_current: e.target.checked })}
              />
              <span>Current employment</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <span>Status:</span>
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })}
                className="border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-100"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </label>
          </div>

          <Field label="Role Summary">
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Responsibilities" hint="One item per line.">
              <textarea
                rows={5}
                value={editing.responsibilitiesText}
                onChange={(e) => setEditing({ ...editing, responsibilitiesText: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Achievements / Outcomes" hint="One item per line.">
              <textarea
                rows={5}
                value={editing.achievementsText}
                onChange={(e) => setEditing({ ...editing, achievementsText: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <FileUploadField
            label="Company Logo"
            folder="logos"
            accept="image"
            value={editing.logo_path}
            onChange={(path) => setEditing({ ...editing, logo_path: path })}
          />

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save Experience'}
            </button>
          </div>
        </form>
      )}

      {/* Search & filter */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company or designation…"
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
        <div className="py-10 text-sm text-zinc-500">Loading experience…</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No experience entries yet"
          description="Add your confirmed employment history when you are ready to publish it."
          action={
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Experience</span>
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Role & Company</th>
                <th className="px-4 py-3 font-medium">Period</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((item) => {
                const realIdx = items.findIndex((x) => x.id === item.id);
                return (
                  <tr key={item.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-100">{item.designation}</div>
                      <div className="text-zinc-400">{item.company}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">
                      {dateRange(item.start_date, item.end_date, item.is_current) || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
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
                          onClick={() => quickStatus(item, item.status === 'published' ? 'unpublished' : 'published')}
                          className={btnSecondary}
                        >
                          {item.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => openEdit(item)} className={btnSecondary}>
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setToDelete(item)} className={btnDanger}>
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
        title="Delete experience entry?"
        description={`This will permanently remove "${toDelete?.designation} at ${toDelete?.company}".`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
