import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import { SOCIAL_PLATFORM_LABELS, type SocialLink, type SocialPlatform, type Status } from '@/lib/types';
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
  platform: SocialPlatform;
  label: string;
  url: string;
  show_in_hero: boolean;
  show_in_footer: boolean;
  status: Status;
}

const EMPTY: FormState = {
  platform: 'linkedin',
  label: 'LinkedIn',
  url: '',
  show_in_hero: true,
  show_in_footer: true,
  status: 'published',
};

export function AdminSocialsPage() {
  const [items, setItems] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<SocialLink | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('social_links').select('*').order('sort_order');
      if (error) throw error;
      setItems((data ?? []) as SocialLink[]);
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
        platform: editing.platform,
        label: editing.label.trim() || SOCIAL_PLATFORM_LABELS[editing.platform],
        url: editing.url.trim(),
        show_in_hero: editing.show_in_hero,
        show_in_footer: editing.show_in_footer,
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('social_links').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('social_links').insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Social link saved.' });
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
    await supabase.rpc('reorder_items', { p_table: 'social_links', p_ids: next.map((i) => i.id) });
  };

  return (
    <div>
      <PageHeader
        title="Social Links"
        description="Manage LinkedIn, GitHub, and other professional links displayed in the Hero, Contact, and Footer."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Link</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-4 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">{editing.id ? 'Edit Link' : 'New Social Link'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Platform">
              <select
                value={editing.platform}
                onChange={(e) => {
                  const p = e.target.value as SocialPlatform;
                  setEditing({ ...editing, platform: p, label: SOCIAL_PLATFORM_LABELS[p] });
                }}
                className={inputCls}
              >
                {Object.entries(SOCIAL_PLATFORM_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <Field label="Display Label">
              <input type="text" value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Publish Status">
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })} className={inputCls}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>
          <Field label="URL" required>
            <input type="url" required value={editing.url} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="https://linkedin.com/in/..." className={inputCls} />
          </Field>
          <div className="flex flex-wrap gap-6 text-xs text-zinc-300">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={editing.show_in_hero} onChange={(e) => setEditing({ ...editing, show_in_hero: e.target.checked })} />
              <span>Show in Hero</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={editing.show_in_footer} onChange={(e) => setEditing({ ...editing, show_in_footer: e.target.checked })} />
              <span>Show in Footer</span>
            </label>
          </div>
          <div className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>Save Link</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading links…</div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No social links yet"
          description="Add your LinkedIn, GitHub, and other professional profiles."
          action={
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Link</span>
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Label & URL</th>
                <th className="px-4 py-3 font-medium">Placement</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-zinc-900/40">
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-100">{item.label || item.platform}</div>
                    <div className="truncate max-w-xs text-zinc-500">{item.url}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-400">
                    {[item.show_in_hero && 'Hero', item.show_in_footer && 'Footer'].filter(Boolean).join(', ') || 'Contact only'}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={item.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button type="button" onClick={() => move(idx, -1)} disabled={idx === 0} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => move(idx, 1)} disabled={idx === items.length - 1} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: item.id,
                            platform: item.platform,
                            label: item.label,
                            url: item.url,
                            show_in_hero: item.show_in_hero,
                            show_in_footer: item.show_in_footer,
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
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete social link?"
        description={`Remove "${toDelete?.label}"?`}
        busy={saving}
        onConfirm={async () => {
          if (!toDelete) return;
          setSaving(true);
          await supabase.from('social_links').delete().eq('id', toDelete.id);
          setToDelete(null);
          setSaving(false);
          await load();
        }}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
