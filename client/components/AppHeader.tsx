'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Sparkles, 
  Calendar, 
  Ticket, 
  Users, 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  UserPlus, 
  ShieldCheck, 
  Flame 
} from 'lucide-react';
import { useAuth } from '@/lib/hooks/useAuth';
import { apiFetch } from '@/lib/api';
import { NotificationBell } from './NotificationBell';

const roleHome: Record<string, string> = {
  STUDENT: '/student',
  ORGANIZER: '/organizer',
  ADMIN: '/admin',
};

const roleLinks: Record<string, { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[]> = {
  STUDENT: [
    { href: '/events', label: 'Explore Events', icon: Calendar },
    { href: '/student/registrations', label: 'FastPass Passes', icon: Ticket },
    { href: '/teams', label: 'Squad Hub', icon: Users },
  ],
  ORGANIZER: [
    { href: '/organizer', label: 'HQ Dashboard', icon: LayoutDashboard },
    { href: '/events', label: 'All Events', icon: Calendar },
    { href: '/organizer/events/new', label: 'New Event', icon: Sparkles },
  ],
  ADMIN: [
    { href: '/admin', label: 'Moderation HQ', icon: ShieldCheck },
    { href: '/events', label: 'Browse Public', icon: Calendar },
  ],
};

const roleBadges: Record<string, { label: string; color: string }> = {
  STUDENT: { label: 'Student Pass', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
  ORGANIZER: { label: 'Club Lead', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
  ADMIN: { label: 'SuperAdmin', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
};

export function AppHeader() {
  const { user, loading, checkAuth } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Proceed even if network error
    } finally {
      await checkAuth();
      router.push('/login');
    }
  }

  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-all ${
      isAuthPage ? 'bg-[#0a2e68]/85 border-white/10' : 'bg-slate-950/70 border-white/10'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Logo / Brand */}
        <div className="flex items-center gap-6">
          <Link 
            href={user ? roleHome[user.role] ?? '/' : '/'} 
            className="flex items-center gap-2.5 group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-105 group-hover:shadow-indigo-500/40 transition-all">
              <Flame className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1.5">
                GatherActive
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Campus
                </span>
              </span>
            </div>
          </Link>

          {/* Navigation Links for Authed Users */}
          {user && (
            <nav className="hidden md:flex items-center gap-1 ml-4">
              {(roleLinks[user.role] ?? []).map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                      isActive
                        ? 'bg-white/10 text-white shadow-sm border border-white/15'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        {/* Right side items */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="h-8 w-24 rounded-lg bg-white/5 animate-pulse"></div>
          ) : user ? (
            <>
              {/* Role badge */}
              <div className="hidden sm:flex items-center">
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${roleBadges[user.role]?.color || 'bg-white/5 text-slate-300'}`}>
                  {roleBadges[user.role]?.label || user.role}
                </span>
              </div>

              {/* Notification bell */}
              <NotificationBell />

              {/* User email badge */}
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-semibold text-slate-200">
                  {user.email.split('@')[0]}
                </span>
                <span className="text-[10px] text-slate-400 truncate max-w-[120px]">
                  {user.email}
                </span>
              </div>

              {/* Logout button */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/5 hover:border-rose-500/20 transition-all"
                title="Log out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                href="/events"
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all"
              >
                Explore Events
              </Link>
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-200 hover:bg-white/10 border border-white/10 transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-400" />
                Log in
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold gradient-button"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Join Campus
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation bar when user is logged in */}
      {user && (
        <div className="md:hidden border-t border-white/5 px-4 py-2 flex items-center justify-around bg-slate-950/90 overflow-x-auto">
          {(roleLinks[user.role] ?? []).map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex flex-col items-center gap-1 py-1 px-3 text-[11px] font-medium transition-all ${
                  isActive ? 'text-indigo-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}