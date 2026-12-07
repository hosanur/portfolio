import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import type { Profile, SiteSettings } from '@/lib/types';
import { Field, FileUploadField, Notice, PageHeader, btnPrimary, inputCls } from '@/components/admin/AdminUI';

type Tab = 'profile' | 'hero' | 'about';

export function AdminProfilePage() {
  const [tab, setTab] = useState<Tab>('profile');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [p, s] = await Promise.all([
          supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
          supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
        ]);
        if (p.error) throw p.error;
        if (s.error) throw s.error;
        setProfile(
          (p.data as Profile) ?? {
            id: 1,
            full_name: '',
            professional_title: '',
            short_intro: '',
            current_focus: '',
            location: '',
            email: '',
            phone: '',
            show_phone: false,
            photo_path: null,
            about_heading: '',
            about_lead: '',
            biography: '',
            career_background: '',
            isp_experience: '',
            technical_interests: '',
            professional_objectives: '',
            career_direction: '',
            availability_note: '',
            updated_at: '',
          },
        );
        setSettings((s.data as SiteSettings) ?? null);
      } catch (e) {
        setMsg({ kind: 'error', text: errorMessage(e) });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMsg(null);
    try {
      const { error: pErr } = await supabase.from('profile').upsert({
        id: 1,
        full_name: profile.full_name,
        professional_title: profile.professional_title,
        short_intro: profile.short_intro,
        current_focus: profile.current_focus,
        location: profile.location,
        email: profile.email,
        phone: profile.phone,
        show_phone: profile.show_phone,
        photo_path: profile.photo_path,
        about_heading: profile.about_heading,
        about_lead: profile.about_lead,
        biography: profile.biography,
        career_background: profile.career_background,
        isp_experience: profile.isp_experience,
        technical_interests: profile.technical_interests,
        professional_objectives: profile.professional_objectives,
        career_direction: profile.career_direction,
        availability_note: profile.availability_note,
      });
      if (pErr) throw pErr;

      if (settings) {
        const { error: sErr } = await supabase
          .from('site_settings')
          .update({
            hero_eyebrow: settings.hero_eyebrow,
            hero_title: settings.hero_title,
            hero_subtitle: settings.hero_subtitle,
            hero_cta_contact: settings.hero_cta_contact,
            hero_cta_cv: settings.hero_cta_cv,
            show_topology: settings.show_topology,
            hero_image_path: settings.hero_image_path,
            about_image_path: settings.about_image_path,
          })
          .eq('id', 1);
        if (sErr) throw sErr;
      }

      setMsg({ kind: 'success', text: 'Changes saved and live on the public portfolio.' });
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <div className="py-12 text-sm text-zinc-400">Loading profile…</div>;
  }

  return (
    <form onSubmit={handleSave}>
      <PageHeader
        title="Profile, Hero & About Me"
        description="Manage your core identity, hero messaging, and editorial biography."
        actions={
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving…' : 'Save changes'}</span>
          </button>
        }
      />

      {msg && (
        <div className="mb-6">
          <Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} />
        </div>
      )}

      <div className="mb-6 flex border-b border-zinc-800">
        {(
          [
            ['profile', 'Profile Details'],
            ['hero', 'Hero Section'],
            ['about', 'About Me'],
          ] as [Tab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`border-b-2 px-4 py-2.5 text-xs font-medium ${
              tab === k ? 'border-signal text-white' : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="grid gap-5 border border-zinc-800 bg-zinc-950 p-6 sm:grid-cols-2">
          <Field label="Full Name" required>
            <input
              type="text"
              required
              value={profile.full_name}
              onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Professional Designation / Title">
            <input
              type="text"
              value={profile.professional_title}
              onChange={(e) => setProfile({ ...profile, professional_title: e.target.value })}
              placeholder="Network Engineer · ISP Operations"
              className={inputCls}
            />
          </Field>
          <Field label="Location">
            <input
              type="text"
              value={profile.location}
              onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              placeholder="City, Country"
              className={inputCls}
            />
          </Field>
          <Field label="Professional Email">
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="you@domain.com"
              className={inputCls}
            />
          </Field>
          <Field label="Phone (optional)">
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={profile.show_phone}
                onChange={(e) => setProfile({ ...profile, show_phone: e.target.checked })}
              />
              <span>Display phone number publicly</span>
            </label>
          </div>
          <div className="sm:col-span-2">
            <Field label="Availability Note (optional)">
              <input
                type="text"
                value={profile.availability_note}
                onChange={(e) => setProfile({ ...profile, availability_note: e.target.value })}
                placeholder="e.g., Open to NOC and Network Engineering opportunities"
                className={inputCls}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <FileUploadField
              label="Profile Photo"
              folder="profile"
              accept="image"
              value={profile.photo_path}
              onChange={(path) => setProfile({ ...profile, photo_path: path })}
              hint="Portrait photo displayed in the About section."
            />
          </div>
        </div>
      )}

      {tab === 'hero' && (
        <div className="grid gap-5 border border-zinc-800 bg-zinc-950 p-6 sm:grid-cols-2">
          <Field label="Hero Eyebrow Label">
            <input
              type="text"
              value={settings?.hero_eyebrow ?? ''}
              onChange={(e) => settings && setSettings({ ...settings, hero_eyebrow: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Hero Headline Override" hint="Leave blank to use your Full Name.">
            <input
              type="text"
              value={settings?.hero_title ?? ''}
              onChange={(e) => settings && setSettings({ ...settings, hero_title: e.target.value })}
              placeholder={profile.full_name}
              className={inputCls}
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Short Introduction (Hero Lead)">
              <textarea
                rows={3}
                value={profile.short_intro}
                onChange={(e) => setProfile({ ...profile, short_intro: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Current Professional Focus">
              <input
                type="text"
                value={profile.current_focus}
                onChange={(e) => setProfile({ ...profile, current_focus: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Contact Button Label">
            <input
              type="text"
              value={settings?.hero_cta_contact ?? ''}
              onChange={(e) => settings && setSettings({ ...settings, hero_cta_contact: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Download CV Button Label">
            <input
              type="text"
              value={settings?.hero_cta_cv ?? ''}
              onChange={(e) => settings && setSettings({ ...settings, hero_cta_cv: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="sm:col-span-2">
            <FileUploadField
              label="Hero Right-Side Image (replaces Network Topology diagram)"
              folder="hero"
              accept="image"
              value={settings?.hero_image_path ?? null}
              onChange={(path) => settings && setSettings({ ...settings, hero_image_path: path })}
              hint="Upload any photo, diagram or artwork to replace the default topology illustration. Remove it to restore the default SVG topology."
            />
          </div>
          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={settings?.show_topology ?? true}
                onChange={(e) => settings && setSettings({ ...settings, show_topology: e.target.checked })}
              />
              <span>Show default SVG network topology diagram when no custom Hero image is uploaded</span>
            </label>
          </div>
        </div>
      )}

      {tab === 'about' && (
        <div className="space-y-5 border border-zinc-800 bg-zinc-950 p-6">
          <Field label="Section Heading">
            <input
              type="text"
              value={profile.about_heading}
              onChange={(e) => setProfile({ ...profile, about_heading: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Editorial Lead Statement">
            <textarea
              rows={2}
              value={profile.about_lead}
              onChange={(e) => setProfile({ ...profile, about_lead: e.target.value })}
              className={inputCls}
            />
          </Field>
          <Field label="Biography" hint="Separate paragraphs with a blank line.">
            <textarea
              rows={5}
              value={profile.biography}
              onChange={(e) => setProfile({ ...profile, biography: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Career Background">
              <textarea
                rows={4}
                value={profile.career_background}
                onChange={(e) => setProfile({ ...profile, career_background: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="ISP Industry Experience">
              <textarea
                rows={4}
                value={profile.isp_experience}
                onChange={(e) => setProfile({ ...profile, isp_experience: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Technical Interests">
              <textarea
                rows={4}
                value={profile.technical_interests}
                onChange={(e) => setProfile({ ...profile, technical_interests: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field label="Professional Objectives">
              <textarea
                rows={4}
                value={profile.professional_objectives}
                onChange={(e) => setProfile({ ...profile, professional_objectives: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>
          <Field label="Career Direction Callout">
            <input
              type="text"
              value={profile.career_direction}
              onChange={(e) => setProfile({ ...profile, career_direction: e.target.value })}
              className={inputCls}
            />
          </Field>
          <div className="border-t border-zinc-800 pt-5 space-y-4">
            <FileUploadField
              label="About Section Visual / Topology Image"
              folder="about"
              accept="image"
              value={settings?.about_image_path ?? null}
              onChange={(path) => settings && setSettings({ ...settings, about_image_path: path })}
              hint="Upload your own image or network diagram to replace the default Topology graphic in the About section. Remove it to restore the default."
            />
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={settings?.show_topology ?? true}
                onChange={(e) => settings && setSettings({ ...settings, show_topology: e.target.checked })}
              />
              <span>Show default SVG Topology diagram when no custom About image is uploaded</span>
            </label>
          </div>
        </div>
      )}
    </form>
  );
}
