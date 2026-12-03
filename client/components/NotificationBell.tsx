'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface NotificationItem {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const refreshCount = useCallback(async () => {
    try {
      const count = await apiFetch<number>('/api/notifications/unread-count');
      setUnreadCount(typeof count === 'number' ? count : 0);
    } catch {
      // Not logged in or request failed
    }
  }, []);

  useEffect(() => {
    refreshCount();
    const interval = setInterval(refreshCount, 25000);
    return () => clearInterval(interval);
  }, [refreshCount]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next && !loaded) {
      try {
        const all: NotificationItem[] = await apiFetch('/api/notifications/mine');
        setItems(all.slice(0, 5));
        setLoaded(true);
      } catch {
        // Leave dropdown empty
      }
    }
  }

  async function handleMarkAllRead() {
    try {
      await apiFetch('/api/notifications/read-all', { method: 'PATCH' });
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={handleToggle}
        className="relative p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-all border border-white/5 hover:border-white/15 backdrop-blur-md"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5 transition-transform active:rotate-12" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-pink-500 to-rose-600 px-1.5 text-[11px] font-bold text-white shadow-lg shadow-pink-500/30">
            <span className="absolute inset-0 rounded-full bg-pink-400 animate-ping opacity-75"></span>
            <span className="relative">{unreadCount > 9 ? '9+' : unreadCount}</span>
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-84 sm:w-96 rounded-2xl glass-panel shadow-2xl shadow-black/80 border border-white/15 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-slate-900/60 backdrop-blur-xl">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold text-white tracking-wide">Campus Alerts</span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="py-10 px-4 text-center">
              <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
              <p className="text-sm text-slate-400">No notifications right now.</p>
              <p className="text-xs text-slate-600 mt-1">You&apos;re completely up to speed!</p>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-white/5">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`p-3.5 transition-colors text-sm hover:bg-white/5 ${
                    n.read ? 'text-slate-400 opacity-80' : 'bg-indigo-950/20 text-slate-100 font-medium'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {!n.read && (
                      <span className="mt-1.5 w-2 h-2 rounded-full bg-indigo-400 shrink-0 shadow-sm shadow-indigo-400"></span>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm leading-relaxed">{n.message}</p>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-slate-500 font-normal">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="group flex items-center justify-center gap-1.5 border-t border-white/10 px-4 py-3 text-center text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-slate-900/40 hover:bg-indigo-950/30 transition-all"
          >
            <span>View all campus notifications</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      )}
    </div>
  );
}