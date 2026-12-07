import { useRef, useState, type ReactNode } from 'react';
import { Upload, X, FileText, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type { Status } from '@/lib/types';
import { errorMessage } from '@/lib/supabase';
import { formatBytes, openDocument, publicUrl, uploadFile } from '@/lib/storage';

export function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    published: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
    draft: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    unpublished: 'border-zinc-600 bg-zinc-800/70 text-zinc-400',
  };
  return (
    <span className={`inline-flex items-center border px-2 py-0.5 text-[11px] font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}

export function Notice({ kind, message, onClose }: { kind: 'success' | 'error'; message: string; onClose?: () => void }) {
  const isOk = kind === 'success';
  return (
    <div
      role={isOk ? 'status' : 'alert'}
      className={`flex items-start gap-2.5 border px-4 py-3 text-sm ${
        isOk
          ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
          : 'border-red-500/40 bg-red-950/40 text-red-200'
      }`}
    >
      {isOk ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
      <span className="flex-1">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md border border-zinc-700 bg-zinc-950 p-6">
        <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-500 disabled:opacity-50"
          >
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="border border-dashed border-zinc-800 bg-zinc-950/60 px-6 py-12 text-center">
      <p className="text-sm font-medium text-zinc-200">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-xs text-zinc-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-zinc-300">
        {label}
        {required && <span className="ml-0.5 text-red-400">*</span>}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint && <span className="mt-1 block text-[11px] text-zinc-500">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'w-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-signal focus:outline-none';
export const btnPrimary =
  'inline-flex items-center gap-2 bg-signal px-4 py-2 text-xs font-medium text-white hover:bg-blue-500 disabled:opacity-50';
export const btnSecondary =
  'inline-flex items-center gap-2 border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-50';
export const btnDanger =
  'inline-flex items-center gap-2 border border-red-500/40 bg-red-950/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-900/40 disabled:opacity-50';

export function FileUploadField({
  label,
  folder,
  accept,
  value,
  onChange,
  hint,
}: {
  label: string;
  folder: string;
  accept: 'image' | 'pdf';
  value: string | null;
  onChange: (path: string | null, meta?: { fileName: string; size: number }) => void;
  hint?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    setProgress(5);
    try {
      const item = await uploadFile(file, {
        folder,
        accept,
        onProgress: (p) => setProgress(p),
      });
      onChange(item.path, { fileName: item.file_name, size: item.size_bytes });
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setProgress(null);
      if (ref.current) ref.current.value = '';
    }
  };

  const imgSrc = accept === 'image' ? publicUrl(value) : null;

  return (
    <div>
      <span className="block text-xs font-medium text-zinc-300">{label}</span>
      <div className="mt-1.5 flex flex-wrap items-center gap-4 border border-zinc-800 bg-zinc-950 p-3">
        {accept === 'image' && imgSrc && (
          <img src={imgSrc} alt="" className="h-14 w-20 border border-zinc-800 object-cover" />
        )}
        {accept === 'pdf' && value && (
          <button
            type="button"
            onClick={() => openDocument(value).catch((e) => setErr(errorMessage(e)))}
            className="inline-flex items-center gap-2 border border-zinc-700 px-3 py-2 text-xs text-zinc-200 hover:border-signal"
          >
            <FileText className="h-4 w-4 text-signal" />
            <span>Preview PDF</span>
          </button>
        )}

        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            ref={ref}
            type="file"
            accept={accept === 'image' ? 'image/jpeg,image/png,image/webp' : 'application/pdf'}
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            disabled={progress !== null}
            onClick={() => ref.current?.click()}
            className={btnSecondary}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{value ? 'Replace file' : accept === 'image' ? 'Upload image' : 'Upload PDF'}</span>
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {progress !== null && (
        <div className="mt-2">
          <div className="h-1.5 w-full bg-zinc-800">
            <div className="h-full bg-signal transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="mt-1 block text-[11px] text-zinc-400">Uploading… {progress}%</span>
        </div>
      )}
      {err && <p className="mt-1.5 text-xs text-red-400">{err}</p>}
      {hint && !err && (
        <p className="mt-1 text-[11px] text-zinc-500">
          {hint} ({accept === 'image' ? `JPG/PNG/WebP up to ${formatBytes(10 * 1024 * 1024)}` : `PDF up to ${formatBytes(20 * 1024 * 1024)}`})
        </p>
      )}
    </div>
  );
}
