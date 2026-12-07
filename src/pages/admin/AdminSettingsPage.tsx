import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import { DEFAULT_NAV_LABELS, SECTION_KEYS, type SectionKey, type SiteSettings } from '@/lib/types';
import { Field, FileUploadField, Notice, PageHeader, btnPrimary, inputCls } from '@/components/admin/AdminUI';

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
        if (error) throw error;
        setSettings(data as SiteSettings);
      } catch (e) {
        setMsg({ kind: 'error', text: errorMessage(e) });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMsg(null);
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          site_title: settings.site_title,
          site_url: settings.site_url,
          nav_labels: settings.nav_labels,
          section_visibility: settings.section_visibility,
          footer_text: settings.footer_text,
          seo_title: settings.seo_title,
          seo_description: settings.seo_description,
          seo_keywords: settings.seo_keywords,
          og_image_path: settings.og_image_path,
          favicon_path: settings.favicon_path,
        })
        .eq('id', 1);
      if (error) throw error;
      setMsg({ kind: 'success', text: 'Website and SEO settings saved.' });
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) {
    return <div className="py-12 text-sm text-zinc-400">Loading settings…</div>;
  }

  const navLabels = { ...DEFAULT_NAV_LABELS, ...(settings.nav_labels ?? {}) };
  const vis = settings.section_visibility ?? {};

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <PageHeader
        title="Website & SEO Settings"
        description="Control site title, navigation labels, section visibility, footer text, and search-engine metadata."
        actions={
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving…' : 'Save Settings'}</span>
          </button>
        }
      />

      {msg && <Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} />}

      <section className="grid gap-5 border border-zinc-800 bg-zinc-950 p-6 sm:grid-cols-2">
        <h2 className="text-sm font-semibold text-zinc-100 sm:col-span-2">General Website Settings</h2>
        <Field label="Website Brand Title">
          <input
            type="text"
            value={settings.site_title}
            onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="Public Site URL" hint="Used for canonical SEO tags (e.g., https://yourdomain.com).">
          <input
            type="url"
            value={settings.site_url}
            onChange={(e) => setSettings({ ...settings, site_url: e.target.value })}
            placeholder="https://..."
            className={inputCls}
          />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Footer Text">
            <input
              type="text"
              value={settings.footer_text}
              onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
              className={inputCls}
            />
          </Field>
        </div>
      </section>

      <section className="space-y-4 border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-sm font-semibold text-zinc-100">Section Visibility & Navigation Labels</h2>
        <p className="text-xs text-zinc-500">
          Empty sections are hidden automatically on the public site; toggle a section off to hide it even when it has published items.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SECTION_KEYS.map((key: SectionKey) => (
            <div key={key} className="space-y-2 border border-zinc-800 bg-zinc-900/40 p-3">
              <label className="flex items-center justify-between text-xs text-zinc-200">
                <span className="capitalize font-medium">{key}</span>
                <input
                  type="checkbox"
                  checked={vis[key] !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      section_visibility: { ...vis, [key]: e.target.checked },
                    })
                  }
                />
              </label>
              <input
                type="text"
                value={navLabels[key]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    nav_labels: { ...navLabels, [key]: e.target.value },
                  })
                }
                aria-label={`${key} navigation label`}
                className="w-full border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-200"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5 border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-sm font-semibold text-zinc-100">SEO & Social Sharing</h2>
        <Field label="SEO Page Title">
          <input
            type="text"
            value={settings.seo_title}
            onChange={(e) => setSettings({ ...settings, seo_title: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="SEO Meta Description">
          <textarea
            rows={2}
            value={settings.seo_description}
            onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })}
            className={inputCls}
          />
        </Field>
        <Field label="SEO Keywords">
          <input
            type="text"
            value={settings.seo_keywords}
            onChange={(e) => setSettings({ ...settings, seo_keywords: e.target.value })}
            className={inputCls}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <FileUploadField
            label="Open Graph Image (1200×630 recommended)"
            folder="seo"
            accept="image"
            value={settings.og_image_path}
            onChange={(path) => setSettings({ ...settings, og_image_path: path })}
          />
          <FileUploadField
            label="Custom Favicon"
            folder="seo"
            accept="image"
            value={settings.favicon_path}
            onChange={(path) => setSettings({ ...settings, favicon_path: path })}
          />
        </div>
      </section>
    </form>
  );
}
