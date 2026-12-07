import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Certificate, Status } from '@/lib/types';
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
  name: string;
  issuer: string;
  issue_date: string;
  expiry_date: string;
  credential_id: string;
  verify_url: string;
  image_path: string | null;
  pdf_path: string | null;
  description: string;
  status: Status;
}

const EMPTY: FormState = {
  name: '',
  issuer: '',
  issue_date: '',
  expiry_date: '',
  credential_id: '',
  verify_url: '',
  image_path: null,
  pdf_path: null,
  description: '',
  status: 'draft',
};

export function AdminCertificatesPage() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Certificate | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('certificates').select('*').order('sort_order');
      if (error) throw error;
      setItems((data ?? []) as Certificate[]);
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
        name: editing.name.trim(),
        issuer: editing.issuer.trim(),
        issue_date: editing.issue_date || null,
        expiry_date: editing.expiry_date || null,
        credential_id: editing.credential_id.trim(),
        verify_url: editing.verify_url.trim(),
        image_path: editing.image_path,
        pdf_path: editing.pdf_path,
        description: editing.description.trim(),
        status: editing.status,
      };
      if (editing.id) {
        const { error } = await supabase.from('certificates').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('certificates').insert({ ...payload, sort_order: items.length + 1 });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: 'Certificate saved.' });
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
      const { error } = await supabase.from('certificates').delete().eq('id', toDelete.id);
      if (error) throw error;
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Certificate deleted.' });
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
      p_table: 'certificates',
      p_ids: next.map((i) => i.id),
    });
    if (error) setMsg({ kind: 'error', text: errorMessage(error) });
  };

  const quickStatus = async (c: Certificate, status: Status) => {
    const { error } = await supabase.from('certificates').update({ status }).eq('id', c.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const filtered = items.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || `${c.name} ${c.issuer} ${c.credential_id}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Certificates Management"
        description="Upload verified certificates with images, PDF documents, and verification links."
        actions={
          <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Certificate</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-5 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">
              {editing.id ? 'Edit Certificate' : 'Add Certificate'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Certificate Name" required>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Issuing Organization">
              <input
                type="text"
                value={editing.issuer}
                onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Issue Date">
              <input
                type="date"
                value={editing.issue_date}
                onChange={(e) => setEditing({ ...editing, issue_date: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Expiration Date (optional)">
              <input
                type="date"
                value={editing.expiry_date}
                onChange={(e) => setEditing({ ...editing, expiry_date: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Credential ID">
              <input
                type="text"
                value={editing.credential_id}
                onChange={(e) => setEditing({ ...editing, credential_id: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Verification URL">
              <input
                type="url"
                value={editing.verify_url}
                onChange={(e) => setEditing({ ...editing, verify_url: e.target.value })}
                placeholder="https://..."
                className={inputCls}
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <FileUploadField
              label="Certificate Image"
              folder="certificates/images"
              accept="image"
              value={editing.image_path}
              onChange={(path) => setEditing({ ...editing, image_path: path })}
            />
            <FileUploadField
              label="Certificate PDF"
              folder="certificates/pdfs"
              accept="pdf"
              value={editing.pdf_path}
              onChange={(path) => setEditing({ ...editing, pdf_path: path })}
            />
          </div>

          <Field label="Publish Status">
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })}
              className="border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-100"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="unpublished">Unpublished</option>
            </select>
          </Field>

          <div className="flex justify-end gap-3 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save Certificate'}
            </button>
          </div>
        </form>
      )}

      <div className="mb-4">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search certificates…"
          className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
        />
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading certificates…</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No certificates added yet"
          description="Only add verified credentials you have completed."
          action={
            <button type="button" onClick={() => setEditing(EMPTY)} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Certificate</span>
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Certificate</th>
                <th className="px-4 py-3 font-medium">Issued</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filtered.map((c) => {
                const realIdx = items.findIndex((x) => x.id === c.id);
                return (
                  <tr key={c.id} className="hover:bg-zinc-900/40">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-100">{c.name}</div>
                      <div className="text-zinc-400">{c.issuer || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-zinc-400">{fullDate(c.issue_date) || '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => move(realIdx, -1)} disabled={realIdx === 0} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => move(realIdx, 1)} disabled={realIdx === items.length - 1} className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => quickStatus(c, c.status === 'published' ? 'unpublished' : 'published')}
                          className={btnSecondary}
                        >
                          {c.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              id: c.id,
                              name: c.name,
                              issuer: c.issuer,
                              issue_date: c.issue_date ?? '',
                              expiry_date: c.expiry_date ?? '',
                              credential_id: c.credential_id,
                              verify_url: c.verify_url,
                              image_path: c.image_path,
                              pdf_path: c.pdf_path,
                              description: c.description,
                              status: c.status,
                            })
                          }
                          className={btnSecondary}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => setToDelete(c)} className={btnDanger}>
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
        title="Delete certificate?"
        description={`This will remove "${toDelete?.name}" from your portfolio.`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
