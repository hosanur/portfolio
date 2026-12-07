import { useState, type FormEvent } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { errorMessage, supabase } from '@/lib/supabase';
import { Field, Notice, PageHeader, btnDanger, btnPrimary, inputCls } from '@/components/admin/AdminUI';

export function AdminAccountPage() {
  const { session, recovery, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const handlePassword = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(null);
    if (password.length < 10) return setMsg({ kind: 'error', text: 'Use at least 10 characters for your password.' });
    if (password !== confirm) return setMsg({ kind: 'error', text: 'Passwords do not match.' });

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setConfirm('');
      setMsg({ kind: 'success', text: 'Password updated successfully.' });
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl space-y-8">
      <PageHeader
        title="Account Security"
        description="Manage your administrator password and active sessions."
      />

      {recovery && (
        <Notice
          kind="success"
          message="You opened a password recovery link. Set your new administrator password below."
        />
      )}

      {msg && <Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} />}

      <section className="border border-zinc-800 bg-zinc-950 p-6 space-y-2 text-xs">
        <div className="flex items-center gap-2 font-semibold text-zinc-100">
          <ShieldCheck className="h-4 w-4 text-signal" />
          <span>Signed-in Administrator</span>
        </div>
        <p className="text-zinc-400">Email: {session?.user.email}</p>
        <p className="text-zinc-500">User ID: {session?.user.id}</p>
      </section>

      <form onSubmit={handlePassword} className="space-y-4 border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-sm font-semibold text-zinc-100">Change Password</h2>
        <Field label="New Password" required hint="Minimum 10 characters.">
          <input
            type="password"
            required
            minLength={10}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
          />
        </Field>
        <Field label="Confirm New Password" required>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputCls}
          />
        </Field>
        <button type="submit" disabled={busy} className={btnPrimary}>
          {busy ? 'Updating…' : 'Update Password'}
        </button>
      </form>

      <section className="border border-zinc-800 bg-zinc-950 p-6">
        <h2 className="text-sm font-semibold text-zinc-100">Sign Out Everywhere</h2>
        <p className="mt-1 text-xs text-zinc-400">
          Revoke all active administrator sessions across all browsers and devices.
        </p>
        <button
          type="button"
          onClick={() => signOut('global')}
          className={`mt-4 ${btnDanger}`}
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out all devices</span>
        </button>
      </section>
    </div>
  );
}
