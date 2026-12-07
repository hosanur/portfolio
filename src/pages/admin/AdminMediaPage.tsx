import { useEffect, useRef, useState } from 'react';
import { Eye, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Bucket, MediaItem, MediaReference } from '@/lib/types';
import { deleteStoredFile, formatBytes, openDocument, publicUrl, uploadFile } from '@/lib/storage';
import { dateTime } from '@/lib/format';
import {
  ConfirmDialog,
  EmptyState,
  Notice,
  PageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
} from '@/components/admin/AdminUI';

export function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [refs, setRefs] = useState<MediaReference[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bucketFilter, setBucketFilter] = useState<'all' | Bucket>('all');
  const [uploading, setUploading] = useState<number | null>(null);
  const [replacing, setReplacing] = useState<MediaItem | null>(null);
  const [toDelete, setToDelete] = useState<MediaItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const uploadRef = useRef<HTMLInputElement>(null);
  const replaceRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [m, r] = await Promise.all([
        supabase.from('media').select('*').order('created_at', { ascending: false }),
        supabase.from('media_references').select('*'),
      ]);
      if (m.error) throw m.error;
      if (r.error) throw r.error;
      setItems((m.data ?? []) as MediaItem[]);
      setRefs((r.data ?? []) as MediaReference[]);
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setMsg(null);
    setUploading(5);
    try {
      for (const file of Array.from(files)) {
        await uploadFile(file, {
          folder: 'library',
          accept: 'any',
          onProgress: (p) => setUploading(p),
        });
      }
      setMsg({ kind: 'success', text: `Uploaded ${files.length} file${files.length > 1 ? 's' : ''}.` });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setUploading(null);
      if (uploadRef.current) uploadRef.current.value = '';
    }
  };

  const handleReplace = async (file: File | undefined) => {
    if (!file || !replacing) return;
    setBusy(true);
    setMsg(null);
    try {
      const accept = replacing.bucket === 'documents' ? 'pdf' : 'image';
      const uploaded = await uploadFile(file, { folder: 'library', accept });
      const { error: repErr } = await supabase.rpc('replace_media_references', {
        p_bucket: replacing.bucket,
        p_old: replacing.path,
        p_new: uploaded.path,
      });
      if (repErr) throw repErr;
      await deleteStoredFile(replacing.bucket, replacing.path);
      setMsg({ kind: 'success', text: `Replaced "${replacing.file_name}" and updated all references.` });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setBusy(false);
      setReplacing(null);
      if (replaceRef.current) replaceRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setBusy(true);
    setMsg(null);
    try {
      const { error: clrErr } = await supabase.rpc('clear_media_references', {
        p_bucket: toDelete.bucket,
        p_path: toDelete.path,
      });
      if (clrErr) throw clrErr;
      await deleteStoredFile(toDelete.bucket, toDelete.path);
      setToDelete(null);
      setMsg({ kind: 'success', text: 'File deleted and references cleaned up.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  const refsFor = (item: MediaItem) => refs.filter((r) => r.bucket === item.bucket && r.path === item.path);

  const filtered = items.filter((item) => {
    if (bucketFilter !== 'all' && item.bucket !== bucketFilter) return false;
    const q = search.trim().toLowerCase();
    return !q || `${item.file_name} ${item.mime_type} ${item.path}`.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        title="Media Library"
        description="Centralized storage for images (JPG, PNG, WebP) and private PDF documents. Deleting or replacing files automatically updates all database references."
        actions={
          <>
            <input
              ref={uploadRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => handleUpload(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading !== null}
              onClick={() => uploadRef.current?.click()}
              className={btnPrimary}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading !== null ? `Uploading ${uploading}%…` : 'Upload Files'}</span>
            </button>
          </>
        }
      />

      <input
        ref={replaceRef}
        type="file"
        accept={replacing?.bucket === 'documents' ? 'application/pdf' : 'image/jpeg,image/png,image/webp'}
        onChange={(e) => handleReplace(e.target.files?.[0])}
        className="hidden"
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search file name…"
          className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
        />
        <select
          value={bucketFilter}
          onChange={(e) => setBucketFilter(e.target.value as 'all' | Bucket)}
          className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
        >
          <option value="all">All files ({items.length})</option>
          <option value="media">Images (public bucket)</option>
          <option value="documents">PDFs (private bucket)</option>
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading media library…</div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No files found"
          description="Upload images or PDF documents here, or upload them directly inside any CMS form."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const usedIn = refsFor(item);
            const isPdf = item.bucket === 'documents';
            const src = !isPdf ? publicUrl(item.path) : null;

            return (
              <div key={item.id} className="flex flex-col justify-between border border-zinc-800 bg-zinc-950">
                <div>
                  <div className="flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-zinc-800 bg-zinc-900">
                    {src ? (
                      <img src={src} alt={item.file_name} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-zinc-400">
                        <FileText className="h-8 w-8 text-signal" />
                        <span className="text-[11px] uppercase tracking-wider">Private PDF</span>
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="truncate text-xs font-medium text-zinc-100" title={item.file_name}>
                      {item.file_name}
                    </div>
                    <div className="mt-1 text-[11px] text-zinc-500">
                      {formatBytes(item.size_bytes)} · {dateTime(item.created_at)}
                    </div>
                    {usedIn.length > 0 ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {usedIn.map((r, i) => (
                          <span
                            key={i}
                            className="border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-300"
                          >
                            {r.source}: {r.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-2 text-[11px] text-zinc-600">Not currently referenced</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-zinc-800 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isPdf) {
                        openDocument(item.path).catch((e) => setMsg({ kind: 'error', text: errorMessage(e) }));
                      } else if (src) {
                        window.open(src, '_blank', 'noopener,noreferrer');
                      }
                    }}
                    className={btnSecondary}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Open</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setReplacing(item);
                        setTimeout(() => replaceRef.current?.click(), 0);
                      }}
                      title="Replace file"
                      className={btnSecondary}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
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
        title="Delete file?"
        description={
          toDelete && refsFor(toDelete).length > 0
            ? `"${toDelete.file_name}" is used in ${refsFor(toDelete).length} place(s). Deleting it will automatically clear those references so no broken links remain.`
            : `Permanently delete "${toDelete?.file_name}" from storage?`
        }
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
