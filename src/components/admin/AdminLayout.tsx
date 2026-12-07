import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  LayoutDashboard,
  User,
  Briefcase,
  FolderKanban,
  Images,
  Award,
  GraduationCap,
  Cpu,
  Compass,
  FileText,
  Mail,
  Share2,
  Settings,
  Image,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Eye,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile, Hero & About', icon: User },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/gallery', label: 'Work Gallery', icon: Images },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/skills', label: 'Skills', icon: Cpu },
  { to: '/admin/learning', label: 'Learning & Roadmap', icon: Compass },
  { to: '/admin/resume', label: 'Resume / CV', icon: FileText },
  { to: '/admin/contact', label: 'Contact & Inbox', icon: Mail },
  { to: '/admin/socials', label: 'Social Links', icon: Share2 },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/settings', label: 'Website & SEO', icon: Settings },
  { to: '/admin/account', label: 'Account Security', icon: ShieldCheck },
];

export function AdminLayout() {
  const { session, isAdmin, loading, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="admin-surface flex min-h-screen items-center justify-center text-sm text-zinc-400">
        Verifying administrator session…
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-zinc-800 px-4">
        <Link to="/admin" className="flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
          <span className="flex h-6 w-6 items-center justify-center bg-signal text-[11px] font-bold text-white">
            HJ
          </span>
          <span>Portfolio CMS</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="text-zinc-400 hover:text-zinc-200 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Admin sections" className="flex-1 overflow-y-auto px-2.5 py-3">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-signal/15 text-white border-l-2 border-signal'
                        : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-zinc-800 p-3 space-y-2">
        <div className="truncate px-2 text-[11px] text-zinc-500">{session.user.email}</div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-surface flex min-h-screen">
      <Helmet>
        <title>Admin — Portfolio CMS</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-zinc-800 bg-zinc-950 lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-zinc-800 bg-zinc-950">{navContent}</div>
          <div className="flex-1 bg-black/70" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950/95 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="inline-flex h-8 w-8 items-center justify-center border border-zinc-800 text-zinc-300 lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="ml-auto flex items-center gap-3">
            <a
              href={`${import.meta.env.BASE_URL}?preview=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 hover:border-signal hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview Drafts</span>
            </a>
            <a
              href={import.meta.env.BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-950 hover:bg-white"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
