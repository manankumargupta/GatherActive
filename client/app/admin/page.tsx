'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Check, 
  X, 
  Calendar, 
  Users, 
  Mail, 
  AlertCircle, 
  Sparkles, 
  Clock, 
  ShieldAlert,
  ArrowRight,
  RotateCw
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface PendingEvent {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  organizer: { name: string; email: string };
}

export default function AdminDashboard() {
  const [events, setEvents] = useState<PendingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadPending() {
    setLoading(true);
    setActionError(null);
    try {
      const data = await apiFetch<PendingEvent[]>('/api/events/pending');
      setEvents(data || []);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load moderation queue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPending();
  }, []);

  async function handleDecision(id: string, status: 'APPROVED' | 'REJECTED') {
    setActionError(null);
    setNotice(null);
    setProcessingId(id);
    try {
      await apiFetch(`/api/events/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setNotice(`Event was successfully marked as ${status}. Organizer notified.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Moderation action failed');
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider mb-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Campus Administration & Moderation</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Event Review Room
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Review proposed student club events, verify campus safety & guidelines, and approve for public student discovery.
          </p>
        </div>

        <button
          onClick={loadPending}
          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors self-start sm:self-auto"
          title="Refresh Queue"
        >
          <RotateCw className="w-4 h-4" />
        </button>
      </div>

      {/* Notification / Error Alerts */}
      {notice && (
        <div className="mt-6 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2.5">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {actionError && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Pending Queue List */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Pending Events Awaiting Action</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {events.length}
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-48 rounded-3xl glass-card animate-shimmer"></div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-20 glass-card rounded-3xl border border-white/10">
            <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">Queue is clear!</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              There are no pending events waiting for moderation. Good job keeping campus active!
            </p>
            <Link
              href="/events"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-button text-xs font-bold"
            >
              <span>Browse Public Events</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {events.map((event) => (
              <div
                key={event.id}
                className="glass-card rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-amber-500/30 transition-all relative overflow-hidden"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full badge-warning uppercase tracking-wider inline-block mb-2">
                      Needs Approval
                    </span>
                    <h3 className="text-xl font-bold text-white">{event.title}</h3>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed whitespace-pre-line">
                      {event.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Users className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Organizer: {event.organizer.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Mail className="w-3.5 h-3.5 text-purple-400" />
                        <span>{event.organizer.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{new Date(event.startsAt).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span>Max Capacity: <strong>{event.capacity}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center gap-2.5 self-end sm:self-auto shrink-0">
                    <button
                      disabled={processingId === event.id}
                      onClick={() => handleDecision(event.id, 'APPROVED')}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>Approve</span>
                    </button>
                    <button
                      disabled={processingId === event.id}
                      onClick={() => handleDecision(event.id, 'REJECTED')}
                      className="px-5 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}