import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Resume } from '@/lib/types';
import { fullDate } from '@/lib/format';
import { deleteStoredFile, formatBytes, openDocument } from '@/lib/storage';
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
  file_path: string | null;
  file_name: string;
  file_size: number;
  uploaded_on: string;
  publishNow: boolean;
}

const today = () => new Date().toISOString().slice(0, 10);

export function AdminResumePage() {
  const [items, setItems] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Resume | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('resumes').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setItems((data ?? []) as Resume[]);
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
    if (!editing.file_path) return setMsg({ kind: 'error', text: 'Please upload a PDF file.' });
    setSaving(true);
    setMsg(null);
    try {
      let id = editing.id;
      const payload = {
        title: editing.title.trim(),
        file_path: editing.file_path,
        file_name: editing.file_name || 'cv.pdf',
        file_size: editing.file_size,
        uploaded_on: editing.uploaded_on || today(),
      };
      if (id) {
        const { error } = await supabase.from('resumes').update(payload).eq('id', id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('resumes').insert(payload).select('id').single();
        if (error) throw error;
        id = data.id;
      }
      if (editing.publishNow && id) {
        const { error } = await supabase.rpc('publish_resume', { p_id: id });
        if (error) throw error;
      }
      setEditing(null);
      setMsg({ kind: 'success', text: editing.publishNow ? 'CV saved and published live.' : 'CV saved as draft.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const publish = async (r: Resume) => {
    setMsg(null);
    const { error } = await supabase.rpc('publish_resume', { p_id: r.id });
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    setMsg({ kind: 'success', text: `"${r.title}" is now the live public CV.` });
    await load();
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('resumes').delete().eq('id', toDelete.id);
      if (error) throw error;
      await deleteStoredFile('documents', toDelete.file_path).catch(() => {});
      setToDelete(null);
      setMsg({ kind: 'success', text: 'CV deleted and file removed from storage.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Resume / CV Management"
        description="Upload, preview, replace, or delete CVs. Publishing a CV automatically updates the public Download CV button with no redeployment."
        actions={
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: '',
                file_path: null,
                file_name: 'cv.pdf',
                file_size: 0,
                uploaded_on: today(),
                publishNow: true,
              })
            }
            className={btnPrimary}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Upload New CV</span>
          </button>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {editing && (
        <form onSubmit={handleSave} className="mb-8 space-y-4 border border-zinc-700 bg-zinc-950 p-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h2 className="text-sm font-semibold text-zinc-100">{editing.id ? 'Edit / Replace CV' : 'Upload CV'}</h2>
            <button type="button" onClick={() => setEditing(null)} className="text-zinc-400"><X className="h-4 w-4" /></button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="CV Title" required>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g., Hosenur Jaman Jony — Network Engineer CV (2026)"
                className={inputCls}
              />
            </Field>
            <Field label="Upload Date">
              <input
                type="date"
                value={editing.uploaded_on}
                onChange={(e) => setEditing({ ...editing, uploaded_on: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <FileUploadField
            label="CV PDF Document"
            folder="resumes"
            accept="pdf"
            value={editing.file_path}
            onChange={(path, meta) =>
              setEditing({
                ...editing,
                file_path: path,
                file_name: meta?.fileName ?? editing.file_name,
                file_size: meta?.size ?? editing.file_size,
              })
            }
            hint="Stored in the private documents bucket and served via short-lived signed URLs."
          />

          <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={editing.publishNow}
              onChange={(e) => setEditing({ ...editing, publishNow: e.target.checked })}
            />
            <span>Publish immediately as the active Download CV file</span>
          </label>

          <div className="flex justify-end gap-2 border-t border-zinc-800 pt-4">
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving…' : 'Save CV'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading CVs…</div>
      ) : items.length === 0 ? (
        <EmptyState
          title="No CV uploaded yet"
          description="Upload a PDF CV and publish it to activate the Download CV button on the public website."
        />
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Title & File</th>
                <th className="px-4 py-3 font-medium">Uploaded</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {items.map((r) => (
                <tr key={r.id} className="hover:bg-zinc-900/40">
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-100">{r.title}</div>
                    <div className="text-zinc-500">
                      {r.file_name} · {formatBytes(r.file_size)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-400">{fullDate(r.uploaded_on)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openDocument(r.file_path).catch((e) => setMsg({ kind: 'error', text: errorMessage(e) }))}
                        className={btnSecondary}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Preview</span>
                      </button>
                      {r.status !== 'published' && (
                        <button type="button" onClick={() => publish(r)} className={btnPrimary}>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Set Live</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setEditing({
                            id: r.id,
                            title: r.title,
                            file_path: r.file_path,
                            file_name: r.file_name,
                            file_size: r.file_size,
                            uploaded_on: r.uploaded_on,
                            publishNow: r.status === 'published',
                          })
                        }
                        className={btnSecondary}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setToDelete(r)} className={btnDanger}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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
        title="Delete CV?"
        description={`This will permanently delete "${toDelete?.title}" and remove its PDF from storage.`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
