import { useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { Profile, SiteSettings, SocialLink } from '@/lib/types';
import { errorMessage, isConfigured, supabase } from '@/lib/supabase';
import { safeHref } from '@/lib/format';
import { SectionHeader } from './SectionHeader';
import { SocialIcon } from './SocialIcon';

interface ContactProps {
  index: number;
  profile: Profile | null;
  settings: SiteSettings | null;
  socials: SocialLink[];
}

export function ContactSection({ index, profile, settings, socials }: ContactProps) {
  const startedAt = useRef(Date.now());
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    if (!profile?.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!isConfigured) {
      setErr('The contact form will be active once Supabase is connected.');
      return;
    }

    if (name.trim().length < 2) return setErr('Please enter your name (at least 2 characters).');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email.trim())) return setErr('Please enter a valid email address.');
    if (message.trim().length < 10) return setErr('Please write a message of at least 10 characters.');

    setBusy(true);
    try {
      const { error } = await supabase.rpc('submit_contact_message', {
        p_name: name,
        p_email: email,
        p_subject: subject,
        p_message: message,
        p_honeypot: website,
        p_elapsed_ms: Date.now() - startedAt.current,
      });
      if (error) throw error;
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      startedAt.current = Date.now();
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="contact" className="border-b border-ink-700 bg-ink-900 py-20 sm:py-28">
      <div className="mx-auto max-w-frame px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow="Direct Contact"
          title={settings?.contact_heading || "Let's talk networks."}
          subtitle={settings?.contact_intro || 'Send a message directly or connect via the links below.'}
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left contact details */}
          <div className="space-y-8 lg:col-span-5">
            <div className="divide-y divide-ink-700 border-y border-ink-700">
              {profile?.email && (
                <div className="flex items-center justify-between gap-4 py-5">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                      Email
                    </div>
                    <a
                      href={`mailto:${profile.email}`}
                      className="mt-1 inline-flex items-center gap-2 text-base text-paper hover:text-signal"
                    >
                      <Mail className="h-4 w-4 text-signal" />
                      <span>{profile.email}</span>
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex items-center gap-1.5 border border-ink-700 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted hover:border-signal hover:text-paper"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-cyan" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}

              {profile?.show_phone && profile.phone && (
                <div className="py-5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                    Phone
                  </div>
                  <a
                    href={`tel:${profile.phone}`}
                    className="mt-1 inline-flex items-center gap-2 text-base text-paper hover:text-signal"
                  >
                    <Phone className="h-4 w-4 text-signal" />
                    <span>{profile.phone}</span>
                  </a>
                </div>
              )}

              {profile?.location && (
                <div className="py-5">
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                    Location
                  </div>
                  <p className="mt-1 inline-flex items-center gap-2 text-base text-paper">
                    <MapPin className="h-4 w-4 text-signal" />
                    <span>{profile.location}</span>
                  </p>
                </div>
              )}
            </div>

            {socials.length > 0 && (
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                  Profiles
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {socials.map((s) => {
                    const href = safeHref(s.url);
                    if (!href) return null;
                    const title = s.label || s.platform;
                    return (
                      <a
                        key={s.id}
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        aria-label={title}
                        title={title}
                        className="group inline-flex h-10 w-10 items-center justify-center border border-ink-700 bg-ink-950 text-muted transition-all duration-200 hover:-translate-y-0.5 hover:border-signal hover:bg-signal/15 hover:text-paper hover:shadow-[0_6px_18px_-6px_rgba(61,123,255,0.45)]"
                      >
                        <SocialIcon platform={s.platform} className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right contact form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5 border border-ink-700 bg-ink-950 p-6 sm:p-8"
            >
              {/* Honeypot field — hidden from humans */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                  >
                    Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-2 w-full border border-ink-700 bg-ink-900 px-3.5 py-2.5 text-sm text-paper placeholder:text-dim focus:border-signal focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                  >
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="mt-2 w-full border border-ink-700 bg-ink-900 px-3.5 py-2.5 text-sm text-paper placeholder:text-dim focus:border-signal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Role inquiry, network project, or technical discussion"
                  className="mt-2 w-full border border-ink-700 bg-ink-900 px-3.5 py-2.5 text-sm text-paper placeholder:text-dim focus:border-signal focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  maxLength={5000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here…"
                  className="mt-2 w-full resize-y border border-ink-700 bg-ink-900 px-3.5 py-2.5 text-sm text-paper placeholder:text-dim focus:border-signal focus:outline-none"
                />
              </div>

              {err && (
                <div role="alert" className="border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-300">
                  {err}
                </div>
              )}

              {sent && (
                <div role="status" className="border border-cyan/40 bg-cyan/10 px-4 py-3 text-sm text-cyan">
                  Thank you — your message has been received. I will get back to you soon.
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2.5 bg-paper px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-950 transition-colors hover:bg-signal hover:text-paper disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{busy ? 'Sending…' : 'Send message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
