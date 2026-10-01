'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/hooks/useAuth';
import { apiFetch } from '@/lib/api';
import { NotificationBell } from './NotificationBell';

const roleHome: Record<string, string> = {
  STUDENT: '/student',
  ORGANIZER: '/organizer',
  ADMIN: '/admin',
};

const roleLinks: Record<string, { href: string; label: string }[]> = {
  STUDENT: [
    { href: '/events', label: 'Events' },
    { href: '/student/registrations', label: 'My Registrations' },
    { href: '/teams', label: 'My Teams' },
  ],
  ORGANIZER: [{ href: '/organizer', label: 'Dashboard' }],
  ADMIN: [{ href: '/admin', label: 'Dashboard' }],
};

export function AppHeader() {
  const { user, loading } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
    }
  }

  if (loading || !user) {
    return (
      <header className="border-b p-4">
        <Link href="/" className="font-semibold">
          GatherActive
        </Link>
      </header>
    );
  }

  return (
    <header className="flex items-center justify-between border-b bg-white px-6 py-4 shadow-sm">
      <div className="flex items-center gap-6">
        <Link href={roleHome[user.role] ?? '/'} className="text-lg font-bold tracking-tight text-blue-600">
          GatherActive
        </Link>
        <nav className="flex gap-4 text-sm">
          {(roleLinks[user.role] ?? []).map((link) => (
            <Link key={link.href} href={link.href} className="text-gray-600 hover:text-black">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        <span className="text-sm text-gray-500">{user.email}</span>
        <button onClick={handleLogout} className="text-sm underline">
          Log out
        </button>
      </div>
    </header>
  );
}