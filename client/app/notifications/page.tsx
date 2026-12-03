'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Bell, 
  CheckCheck, 
  Clock, 
  ArrowLeft, 
  Sparkles, 
  Ticket, 
  Users, 
  Flame, 
  ShieldCheck, 
  CheckCircle2, 
  X,
  AlertCircle
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface NotificationItem {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const load = useCallback(async () => {
    try {
      const data = await apiFetch<NotificationItem[]>('/api/notifications/mine');
      setItems(data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markRead(id: string) {
    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch {
      // Ignore
    }
  }

  async function markAllRead() {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // Ignore
    }
  }

  const unreadCount = items.filter((n) => !n.read).length;
  const filteredItems = items.filter((n) => (filter === 'unread' ? !n.read : true));

  function getNotificationIcon(message: string) {
    const lower = message.toLowerCase();
    if (lower.includes('team') || lower.includes('squad') || lower.includes('invited')) {
      return <Users className="w-5 h-5 text-purple-400" />;
    }
    if (lower.includes('registered') || lower.includes('fastpass') || lower.includes('spot')) {
      return <Ticket className="w-5 h-5 text-emerald-400" />;
    }
    if (lower.includes('waitlist')) {
      return <Clock className="w-5 h-5 text-amber-400" />;
    }
    if (lower.includes('approved') || lower.includes('rejected')) {
      return <ShieldCheck className="w-5 h-5 text-indigo-400" />;
    }
    return <Sparkles className="w-5 h-5 text-indigo-400" />;
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back Home</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Bell className="w-7 h-7 text-indigo-400" />
            <span>Campus Notification Center</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time updates on ticket confirmations, waitlist moves, and squad invites.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white text-xs font-bold transition-all self-start sm:self-auto border border-white/10"
          >
            <CheckCheck className="w-4 h-4 text-emerald-400" />
            <span>Mark All as Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mt-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'all'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          All Activity ({items.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'unread'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          Unread ({unreadCount})
        </button>
      </div>

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Notifications List */}
      {loading ? (
        <div className="mt-8 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-2xl glass-card animate-shimmer"></div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="mt-12 text-center py-20 glass-card rounded-3xl border border-white/10">
          <Bell className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No notifications</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {filter === 'unread'
              ? 'You have read all notifications!'
              : 'You have no campus notifications yet.'}
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {filteredItems.map((n) => (
            <li
              key={n.id}
              onClick={() => !n.read && markRead(n.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-4 ${
                n.read
                  ? 'glass-card border-white/5 text-slate-400 opacity-80 hover:opacity-100'
                  : 'glass-card border-indigo-500/40 bg-indigo-950/30 text-white shadow-lg shadow-indigo-950/40'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 shrink-0 mt-0.5">
                {getNotificationIcon(n.message)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium leading-relaxed">{n.message}</p>
                  {!n.read && (
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 shrink-0 shadow-md shadow-indigo-400"></span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {new Date(n.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}