import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Education, Status } from '@/lib/types';
import { dateRange } from '@/lib/format';
import {
  ConfirmDialog,
  EmptyState,
  Field,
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
  institution: string;
  degree: string;
  subject: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  result: string;
  description: string;
  status: Status;
}

const EMPTY: FormState = {
  institution: '',
  degree: '',
  subject: '',
  start_date: '',
  end_date: '',
  is_current: false,
  result: '',
  description: '',
  status: 'draft',
};

export function AdminEducationPage() {
  const [items, setItems] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Education | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('education').select('*').order('sort_order');
      if (error) throw error;
      setItems((data ?? []) as Education[]);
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
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        institution: editing.institution.trim(),
        degree: editing.degree.trim(),
        subject: editing.subject.trim(),
        start_date: editing.start_date || null,
        end_date: editing.is_current ? null : editing.end_date || null,
        is_current: editing.is_current,
        result: editing.result.trim(),
        description: editing.description.trim(),
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('education').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('education').insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Education record saved.' });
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
      const { error } = await supabase.from('education').delete().eq('id', toDelete.id);
      if (error) throw error;
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Education deleted.' });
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
      p_table: 'education',
      p_ids: next.map((i) => i.id),
    });
    if (error) setMsg({ kind: 'error', text: errorMessage(error) });
  };

  const quickStatus = async (item: Education, status: Status) => {
    const { error } = await supabase.from('education').update({ status }).eq('id', item.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  return (
    <div>
      <PageHeader
        title="Education Management"
        description="Manage academic institutions, degrees, subjects and optional results."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Education</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-4 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              {editing.id ? 'Edit Education' : 'Add Education'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Institution" required>
              <input
                type="text"
                required
                value={editing.institution}
                onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Degree / Program">
              <input
                type="text"
                value={editing.degree}
                onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Subject / Major">
              <input
                type="text"
                value={editing.subject}
                onChange={(e) => setEditing({ ...editing, subject: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Result / Grade (optional)">
              <input
                type="text"
                value={editing.result}
                onChange={(e) => setEditing({ ...editing, result: e.target.value })}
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
              <span>Currently enrolled</span>
            </label>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })}
              className="border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-100"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
          </div>

          <Field label="Description">
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save Education'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading education…</div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No education entries yet"
          description="Add confirmed academic qualifications when ready."
          action={
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Education</span>
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Institution & Degree</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {items.map((ed, idx) => (
                <tr key={ed.id} className="hover:bg-zinc-900/40">
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-100">{ed.institution}</div>
                    <div className="text-zinc-400">{[ed.degree, ed.subject].filter(Boolean).join(' · ') || '—'}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{dateRange(ed.start_date, ed.end_date, ed.is_current) || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={ed.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => quickStatus(ed, ed.status === 'published' ? 'unpublished' : 'published')} className={btnSecondary}>
                        {ed.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: ed.id,
                            institution: ed.institution,
                            degree: ed.degree,
                            subject: ed.subject,
                            start_date: ed.start_date ?? '',
                            end_date: ed.end_date ?? '',
                            is_current: ed.is_current,
                            result: ed.result,
                            description: ed.description,
                            status: ed.status,
                          })
                        }
                        className={btnSecondary}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setToDelete(ed)} className={btnDanger}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete education entry?"
        description={`This will permanently remove "${toDelete?.institution}".`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
