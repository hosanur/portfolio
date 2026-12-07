import { supabase, SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase';
import type { Bucket, MediaItem } from './types';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PDF_TYPES = ['application/pdf'];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // matches bucket limit
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // matches bucket limit

const EXT_BY_TYPE: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
};

export function bucketForType(mime: string): Bucket {
  return mime === 'application/pdf' ? 'documents' : 'media';
}

/** Validates type (MIME + extension) and size. Returns an error message or null. */
export function validateFile(file: File, accept: 'image' | 'pdf' | 'any'): string | null {
  const allowed = accept === 'image' ? IMAGE_TYPES : accept === 'pdf' ? PDF_TYPES : [...IMAGE_TYPES, ...PDF_TYPES];
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!allowed.includes(file.type) || !(EXT_BY_TYPE[file.type] ?? []).includes(ext)) {
    const names = accept === 'image' ? 'JPG, PNG or WebP' : accept === 'pdf' ? 'PDF' : 'JPG, PNG, WebP or PDF';
    return `“${file.name}” is not a supported file. Please upload a ${names} file.`;
  }
  const max = file.type === 'application/pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size > max) return `“${file.name}” is ${formatBytes(file.size)}. The maximum is ${formatBytes(max)}.`;
  if (file.size === 0) return `“${file.name}” is empty.`;
  return null;
}

export function formatBytes(n: number): string {
  if (!n) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(n) / Math.log(1024)), units.length - 1);
  return `${(n / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function safeName(name: string): string {
  const parts = name.split('.');
  const ext = (parts.length > 1 ? parts.pop() : '')!.toLowerCase();
  const base = parts
    .join('.')
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
    .slice(0, 60) || 'file';
  return ext ? `${base}.${ext}` : base;
}

function randomId(): string {
  return (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 10);
}

export function publicUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/** Signed URL for a private document. Works for anonymous visitors only if the document is attached to published content. */
export async function signedUrl(path: string, opts: { download?: string | boolean; expiresIn?: number } = {}): Promise<string> {
  const { data, error } = await supabase.storage
    .from('documents')
    .createSignedUrl(path, opts.expiresIn ?? 600, opts.download ? { download: opts.download } : undefined);
  if (error || !data?.signedUrl) throw error ?? new Error('Could not create a download link.');
  return data.signedUrl;
}

/** Opens a private document in a new tab. The tab is opened synchronously to avoid popup blockers. */
export async function openDocument(path: string, download?: string): Promise<void> {
  const win = download ? null : window.open('about:blank', '_blank');
  try {
    const url = await signedUrl(path, { download });
    if (win) {
      win.opener = null;
      win.location.href = url;
    } else {
      window.location.href = url;
    }
  } catch (e) {
    win?.close();
    throw e;
  }
}

export interface UploadOptions {
  folder: string;
  accept: 'image' | 'pdf' | 'any';
  onProgress?: (percent: number) => void;
  altText?: string;
}

/** Uploads a file with progress reporting and registers it in the media library. */
export async function uploadFile(file: File, opts: UploadOptions): Promise<MediaItem> {
  const invalid = validateFile(file, opts.accept);
  if (invalid) throw new Error(invalid);

  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('Your session has expired. Please sign in again.');

  const bucket = bucketForType(file.type);
  const year = new Date().getFullYear();
  const path = `${opts.folder}/${year}/${randomId()}-${safeName(file.name)}`;
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${bucket}/${encodedPath}`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
    xhr.setRequestHeader('x-upsert', 'false');
    xhr.setRequestHeader('cache-control', 'max-age=31536000');
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) opts.onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let msg = `Upload failed (${xhr.status}).`;
      try {
        const body = JSON.parse(xhr.responseText);
        msg = body.message || body.error || msg;
      } catch {
        /* ignore */
      }
      reject(new Error(msg));
    };
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(file);
  });

  const { data, error } = await supabase
    .from('media')
    .insert({ bucket, path, file_name: file.name, mime_type: file.type, size_bytes: file.size, alt_text: opts.altText ?? '' })
    .select()
    .single();
  if (error) {
    await supabase.storage.from(bucket).remove([path]);
    throw error;
  }
  opts.onProgress?.(100);
  return data as MediaItem;
}

/** Deletes the storage object and its media-library row. Call clear_media_references first if it is in use. */
export async function deleteStoredFile(bucket: Bucket, path: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path]);
  if (error) throw error;
  const { error: dbError } = await supabase.from('media').delete().eq('bucket', bucket).eq('path', path);
  if (dbError) throw dbError;
}
