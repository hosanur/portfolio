import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import {
  LEARNING_KIND_LABELS,
  LEARNING_STAGE_LABELS,
  type LearningItem,
  type LearningKind,
  type LearningStage,
  type Status,
} from '@/lib/types';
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
  kind: LearningKind;
  title: string;
  description: string;
  provider: string;
  stage: LearningStage;
  target_label: string;
  status: Status;
}

const EMPTY: FormState = {
  kind: 'current',
  title: '',
  description: '',
  provider: '',
  stage: 'in_progress',
  target_label: '',
  status: 'draft',
};

export function AdminLearningPage() {
  const [items, setItems] = useState<LearningItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<'all' | LearningKind>('all');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<LearningItem | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('learning_items').select('*').order('kind').order('sort_order');
      if (error) throw error;
      setItems((data ?? []) as LearningItem[]);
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
        kind: editing.kind,
        title: editing.title.trim(),
        description: editing.description.trim(),
        provider: editing.provider.trim(),
        stage: editing.stage,
        target_label: editing.target_label.trim(),
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('learning_items').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('learning_items').insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Learning item saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= items.length) return;
    const next = [...items];
    [next[idx], next[t]] = [next[t], next[idx]];
    setItems(next);
    await supabase.rpc('reorder_items', { p_table: 'learning_items', p_ids: next.map((i) => i.id) });
  };

  const filtered = items.filter((i) => kindFilter === 'all' || i.kind === kindFilter);

  return (
    <div>
      <PageHeader
        title="Learning & Development"
        description="Track current study, lab practice, future certifications, and NOC / Core Network Engineering roadmaps separately from completed credentials."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Item</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-4 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">{editing.id ? 'Edit Learning Item' : 'New Learning Item'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" required>
              <select value={editing.kind} onChange={(e) => setEditing({ ...editing, kind: e.target.value as LearningKind })} className={inputCls}>
                {Object.entries(LEARNING_KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Title" required>
              <input type="text" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Provider / Lab Platform (optional)">
              <input type="text" value={editing.provider} onChange={(e) => setEditing({ ...editing, provider: e.target.value })} placeholder="EVE-NG, GNS3, MikroTik Academy…" className={inputCls} />
            </Field>
            <Field label="Target Timeline (optional)">
              <input type="text" value={editing.target_label} onChange={(e) => setEditing({ ...editing, target_label: e.target.value })} placeholder="Q2 2027, Ongoing…" className={inputCls} />
            </Field>
            <Field label="Progress Stage">
              <select value={editing.stage} onChange={(e) => setEditing({ ...editing, stage: e.target.value as LearningStage })} className={inputCls}>
                {Object.entries(LEARNING_STAGE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Publish Status">
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })} className={inputCls}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={inputCls} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>Save Item</button>
          </div>
        </form>
      )}

      <div className="mb-4">
        <select
          value={kindFilter}
          onChange={(e) => setKindFilter(e.target.value as 'all' | LearningKind)}
          className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
        >
          <option value="all">All categories</option>
          {Object.entries(LEARNING_KIND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading…</div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No items" description="Add learning goals, lab work, or roadmap steps." />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((item) => {
                const realIdx = items.findIndex((x) => x.id === item.id);
                return (
                  <tr key={item.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3 font-medium text-zinc-100">{item.title}</td>
                    <td className="px-4 py-3 text-zinc-400">{LEARNING_KIND_LABELS[item.kind]}</td>
                    <td className="px-4 py-3 text-zinc-300">{LEARNING_STAGE_LABELS[item.stage]}</td>
                    <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => move(realIdx, -1)} disabled={realIdx === 0} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => move(realIdx, 1)} disabled={realIdx === items.length - 1} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase
                              .from('learning_items')
                              .update({ status: item.status === 'published' ? 'unpublished' : 'published' })
                              .eq('id', item.id);
                            await load();
                          }}
                          className={btnSecondary}
                        >
                          {item.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              id: item.id,
                              kind: item.kind,
                              title: item.title,
                              description: item.description,
                              provider: item.provider,
                              stage: item.stage,
                              target_label: item.target_label,
                              status: item.status,
                            })
                          }
                          className={btnSecondary}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setToDelete(item)} className={btnDanger}><Trash2 className="h-3.5 w-3.5" /></button>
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
        title="Delete learning item?"
        description={`Remove "${toDelete?.title}" permanently?`}
        busy={saving}
        onConfirm={async () => {
          if (!toDelete) return;
          setSaving(true);
          await supabase.from('learning_items').delete().eq('id', toDelete.id);
          setToDelete(null);
          setSaving(false);
          await load();
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
