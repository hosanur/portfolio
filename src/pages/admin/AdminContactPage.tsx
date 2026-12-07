import { useEffect, useState, type FormEvent } from 'react';
import { Mail, MailOpen, Save, Trash2 } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { ContactMessage, SiteSettings } from '@/lib/types';
import { dateTime } from '@/lib/format';
import {
  ConfirmDialog,
  EmptyState,
  Field,
  Notice,
  PageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
} from '@/components/admin/AdminUI';

export function AdminContactPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<Pick<SiteSettings, 'contact_heading' | 'contact_intro'> | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [m, s] = await Promise.all([
        supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
        supabase.from('site_settings').select('contact_heading, contact_intro').eq('id', 1).maybeSingle(),
      ]);
      if (m.error) throw m.error;
      if (s.error) throw s.error;
      setMessages((m.data ?? []) as ContactMessage[]);
      setSettings((s.data as Pick<SiteSettings, 'contact_heading' | 'contact_intro'>) ?? { contact_heading: '', contact_intro: '' });
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRead = async (item: ContactMessage) => {
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: !item.is_read })
      .eq('id', item.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    setMessages((prev) => prev.map((x) => (x.id === item.id ? { ...x, is_read: !x.is_read } : x)));
    if (selected?.id === item.id) setSelected({ ...selected, is_read: !selected.is_read });
  };

  const openMessage = async (item: ContactMessage) => {
    setSelected(item);
    if (!item.is_read) {
      await supabase.from('contact_messages').update({ is_read: true }).eq('id', item.id);
      setMessages((prev) => prev.map((x) => (x.id === item.id ? { ...x, is_read: true } : x)));
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('contact_messages').delete().eq('id', toDelete.id);
      if (error) throw error;
      if (selected?.id === toDelete.id) setSelected(null);
      setToDelete(null);
      setMsg({ kind: 'success', text: 'Message deleted.' });
      await load();
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setSaving(false);
    }
  };

  const saveContactCopy = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMsg(null);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ contact_heading: settings.contact_heading, contact_intro: settings.contact_intro })
        .eq('id', 1);
      if (error) throw error;
      setMsg({ kind: 'success', text: 'Contact section copy updated.' });
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const filtered = messages.filter((m) => {
    if (filter === 'unread' && m.is_read) return false;
    const q = search.trim().toLowerCase();
    return !q || `${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Contact & Inbox"
        description="Read messages submitted through your public contact form and edit the contact section copy."
      />

      {msg && <Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} />}

      {/* Inbox */}
      <section>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages…"
            className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'all' | 'unread')}
            className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
          >
            <option value="all">All messages ({messages.length})</option>
            <option value="unread">Unread ({messages.filter((m) => !m.is_read).length})</option>
          </select>
        </div>

        {loading ? (
          <div className="py-10 text-sm text-zinc-500">Loading inbox…</div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No messages" description="Messages sent from your public contact form will appear here." />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="divide-y divide-zinc-800 border border-zinc-800 bg-zinc-950 lg:col-span-5">
              {filtered.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => openMessage(m)}
                  className={`block w-full px-4 py-3.5 text-left transition-colors hover:bg-zinc-900 ${
                    selected?.id === m.id ? 'bg-zinc-900 border-l-2 border-signal' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs ${m.is_read ? 'text-zinc-300' : 'font-semibold text-white'}`}>
                      {m.name}
                    </span>
                    <span className="text-[11px] text-zinc-500">{dateTime(m.created_at)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-zinc-400">{m.subject || '(No subject)'}</div>
                  <div className="mt-1 truncate text-[11px] text-zinc-500">{m.message}</div>
                </button>
              ))}
            </div>

            <div className="border border-zinc-800 bg-zinc-950 p-6 lg:col-span-7">
              {selected ? (
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-zinc-100">
                        {selected.subject || '(No subject)'}
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        From <span className="text-zinc-200">{selected.name}</span> &lt;
                        <a href={`mailto:${selected.email}`} className="text-signal hover:underline">
                          {selected.email}
                        </a>
                        &gt; · {dateTime(selected.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => toggleRead(selected)} className={btnSecondary}>
                        {selected.is_read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                        <span>{selected.is_read ? 'Mark unread' : 'Mark read'}</span>
                      </button>
                      <button type="button" onClick={() => setToDelete(selected)} className={btnDanger}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                    {selected.message}
                  </p>
                  <div className="mt-6 border-t border-zinc-800 pt-4">
                    <a
                      href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject || 'Portfolio inquiry'}`)}`}
                      className={btnPrimary}
                    >
                      Reply via Email
                    </a>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-zinc-500">Select a message to read it.</div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Contact section text */}
      {settings && (
        <form onSubmit={saveContactCopy} className="space-y-4 border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-sm font-semibold text-zinc-100">Public Contact Section Copy</h2>
          <Field label="Heading">
            <input
              type="text"
              value={settings.contact_heading}
              onChange={(e) => setSettings({ ...settings, contact_heading: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Introductory Text">
            <textarea
              rows={2}
              value={settings.contact_intro}
              onChange={(e) => setSettings({ ...settings, contact_intro: e.target.value })}
              className={inputCls}
            />
          </Field>
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Save className="h-3.5 w-3.5" />
            <span>Save Copy</span>
          </button>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete message?"
        description={`Permanently delete the message from "${toDelete?.name}"?`}
        busy={saving}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
