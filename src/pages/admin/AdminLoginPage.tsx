import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Lock, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { errorMessage, isConfigured, supabase } from '@/lib/supabase';
import { Notice, btnPrimary, inputCls } from '@/components/admin/AdminUI';

export function AdminLoginPage() {
  const { session, isAdmin, loading, signOut } = useAuth();
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="admin-surface flex min-h-screen items-center justify-center text-sm text-zinc-400">
        Checking session…
      </div>
    );
  }

  if (session && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    if (!isConfigured) {
      setErr('Supabase environment variables are not configured yet. See SETUP_GUIDE.md.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    setErr(null);
    setInfo(null);
    if (!email.trim()) return setErr('Enter your admin email address.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}admin/account`,
      });
      if (error) throw error;
      setInfo('If that email belongs to an administrator account, a password reset link has been sent.');
    } catch (e2) {
      setErr(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-surface flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <Helmet>
        <title>Admin Sign In — Portfolio CMS</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <div className="w-full max-w-md border border-zinc-800 bg-zinc-950 p-7 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center border border-zinc-700 bg-zinc-900 text-signal">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-100">Admin Dashboard</h1>
            <p className="text-xs text-zinc-500">Private content management system</p>
          </div>
        </div>

        {session && !isAdmin && (
          <div className="mt-6 space-y-4">
            <Notice
              kind="error"
              message="This account is signed in, but it is not authorized as an administrator. Add its user ID to public.admins via supabase/setup_admin.sql."
            />
            <button
              type="button"
              onClick={() => signOut()}
              className="w-full border border-zinc-700 py-2 text-xs font-medium text-zinc-200 hover:bg-zinc-900"
            >
              Sign out
            </button>
          </div>
        )}

        {!session && (
          <form onSubmit={mode === 'login' ? handleLogin : handleReset} className="mt-6 space-y-4">
            {err && <Notice kind="error" message={err} />}
            {info && <Notice kind="success" message={info} />}

            <label className="block">
              <span className="block text-xs font-medium text-zinc-300">Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className={`mt-1.5 ${inputCls}`}
              />
            </label>

            {mode === 'login' && (
              <label className="block">
                <span className="block text-xs font-medium text-zinc-300">Password</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`mt-1.5 ${inputCls}`}
                />
              </label>
            )}

            <button type="submit" disabled={busy} className={`w-full justify-center py-2.5 ${btnPrimary}`}>
              {busy
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Send password reset link'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'reset' : 'login');
                  setErr(null);
                  setInfo(null);
                }}
                className="text-zinc-400 hover:text-zinc-200"
              >
                {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
              </button>
              <Link to="/" className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Public site</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
