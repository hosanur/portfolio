import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 px-5 text-paper tech-grid-bg">
      <Helmet>
        <title>404 — Route Not Found</title>
      </Helmet>
      <div className="w-full max-w-lg border border-ink-700 bg-ink-950 p-8 sm:p-10">
        <div className="font-mono text-xs uppercase tracking-[0.16em] text-signal">
          ERROR 404 // NO ROUTE TO HOST
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-paper">
          Page not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The address you requested does not match any active route on this portfolio.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 bg-paper px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ink-950 hover:bg-signal hover:text-paper"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return home</span>
        </Link>
      </div>
    </div>
  );
}
