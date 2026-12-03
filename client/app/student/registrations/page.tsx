'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { 
  Ticket, 
  Calendar, 
  MapPin, 
  Users, 
  CheckCircle2, 
  Clock, 
  Copy, 
  Check, 
  AlertCircle, 
  X, 
  Trash2, 
  ArrowLeft,
  Sparkles,
  QrCode
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface MyRegistration {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED';
  qrToken: string;
  event: { 
    id: string; 
    title: string; 
    startsAt: string; 
    endsAt: string;
    venue?: { name: string } | null;
    category?: { name: string } | null;
  };
  team: { name: string } | null;
  attendance: { status: 'PRESENT' | 'ABSENT'; scannedAt: string | null } | null;
}

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState<MyRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelModal, setConfirmCancelModal] = useState<MyRegistration | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'waitlisted'>('all');

  async function loadRegistrations() {
    try {
      const data = await apiFetch<MyRegistration[]>('/api/registrations/mine');
      setRegistrations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRegistrations();
  }, []);

  function handleCopyToken(token: string, id: string) {
    navigator.clipboard.writeText(token);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  async function handleCancelRegistration() {
    if (!confirmCancelModal) return;
    const id = confirmCancelModal.id;
    setCancellingId(id);
    try {
      await apiFetch(`/api/registrations/${id}`, { method: 'DELETE' });
      setFeedback('Registration cancelled successfully. Spot released.');
      setConfirmCancelModal(null);
      await loadRegistrations();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel registration');
    } finally {
      setCancellingId(null);
    }
  }

  const filteredRegistrations = registrations.filter((r) => {
    if (filter === 'confirmed') return r.status === 'CONFIRMED';
    if (filter === 'waitlisted') return r.status === 'WAITLISTED';
    return true;
  });

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <Link
            href="/student"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Ticket className="w-7 h-7 text-indigo-400" />
            <span>My Digital Event Wallet</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Flash your dynamic QR FastPass at venue doors for instant admission.
          </p>
        </div>

        <Link
          href="/events"
          className="px-4 py-2.5 rounded-xl gradient-button text-xs font-bold flex items-center gap-2 self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Browse More Events</span>
        </Link>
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
          All Passes ({registrations.length})
        </button>
        <button
          onClick={() => setFilter('confirmed')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'confirmed'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          Confirmed ({registrations.filter((r) => r.status === 'CONFIRMED').length})
        </button>
        <button
          onClick={() => setFilter('waitlisted')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            filter === 'waitlisted'
              ? 'bg-amber-600 text-white shadow-md'
              : 'bg-white/5 text-slate-400 hover:text-white'
          }`}
        >
          Waitlisted ({registrations.filter((r) => r.status === 'WAITLISTED').length})
        </button>
      </div>

      {/* Messages */}
      {feedback && (
        <div className="mt-6 p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 flex items-center justify-between text-sm">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="p-1 hover:bg-white/10 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Pass Cards List */}
      {loading ? (
        <div className="mt-8 space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-60 rounded-3xl glass-card animate-shimmer"></div>
          ))}
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="mt-12 text-center py-20 glass-card rounded-3xl border border-white/10">
          <Ticket className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No passes in wallet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            You haven&apos;t registered for any events yet. Check out what&apos;s happening on campus!
          </p>
          <Link
            href="/events"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-button text-xs font-bold"
          >
            <span>Explore Events</span>
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {filteredRegistrations.map((reg) => {
            const isCheckedIn = reg.attendance?.status === 'PRESENT';
            const isConfirmed = reg.status === 'CONFIRMED';
            const isWaitlisted = reg.status === 'WAITLISTED';
            const isCancelled = reg.status === 'CANCELLED';

            return (
              <div
                key={reg.id}
                className={`relative glass-card rounded-3xl border border-white/15 overflow-hidden transition-all ${
                  isCancelled ? 'opacity-40 grayscale' : 'hover:border-indigo-500/40'
                }`}
              >
                <div className="grid md:grid-cols-3 items-stretch">
                  
                  {/* Left Section: Event Details */}
                  <div className="md:col-span-2 p-6 sm:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10 relative">
                    <div>
                      {/* Status Badges */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {isCheckedIn ? (
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            CHECKED IN
                          </span>
                        ) : isConfirmed ? (
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-live flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                            ADMISSION CONFIRMED
                          </span>
                        ) : isWaitlisted ? (
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-warning flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" />
                            ON WAITLIST
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-400 border border-white/10">
                            CANCELLED
                          </span>
                        )}

                        {reg.team && (
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-squad flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            Squad: {reg.team.name}
                          </span>
                        )}
                      </div>

                      <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                        {reg.event.title}
                      </h2>

                      <div className="mt-4 space-y-2 text-xs sm:text-sm text-slate-300">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                          <span>
                            {new Date(reg.event.startsAt).toLocaleDateString(undefined, {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        {reg.event.venue && (
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                            <span>{reg.event.venue.name}</span>
                          </div>
                        )}
                      </div>

                      {isCheckedIn && reg.attendance?.scannedAt && (
                        <div className="mt-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/20 text-xs text-emerald-300 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span>
                            Scanned in at {new Date(reg.attendance.scannedAt).toLocaleTimeString()}
                          </span>
                        </div>
                      )}

                      {isWaitlisted && (
                        <div className="mt-4 p-3 rounded-xl bg-amber-950/40 border border-amber-500/20 text-xs text-amber-300 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>
                            You are in line. If another student cancels, your status will automatically promote to Confirmed and generate your QR FastPass.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        Ticket ID: <span className="font-mono text-slate-400">{reg.id.slice(0, 8)}...</span>
                      </span>

                      {!isCancelled && !isCheckedIn && (
                        <button
                          onClick={() => setConfirmCancelModal(reg)}
                          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Cancel RSVP</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right Section: Digital QR Code Pass */}
                  <div className="p-6 sm:p-8 bg-slate-950/50 flex flex-col items-center justify-center text-center relative">
                    {/* Authentic notch decorative styling */}
                    <div className="hidden md:block absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#080c14] border-r border-white/10"></div>

                    {isConfirmed ? (
                      <div className="flex flex-col items-center w-full">
                        <div className="p-3.5 rounded-2xl bg-white shadow-xl shadow-indigo-500/10 mb-3 border-4 border-slate-100">
                          <QRCodeSVG
                            value={reg.qrToken}
                            size={140}
                            level="H"
                            includeMargin={false}
                          />
                        </div>

                        <span className="text-[11px] font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1">
                          <QrCode className="w-3.5 h-3.5 text-indigo-400" />
                          FastPass QR
                        </span>

                        <div className="mt-2 flex items-center gap-1.5">
                          <code className="text-[10px] font-mono text-slate-500 max-w-[130px] truncate">
                            {reg.qrToken}
                          </code>
                          <button
                            onClick={() => handleCopyToken(reg.qrToken, reg.id)}
                            className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                            title="Copy QR token"
                          >
                            {copiedId === reg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    ) : isWaitlisted ? (
                      <div className="py-6 flex flex-col items-center">
                        <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3">
                          <Clock className="w-8 h-8 animate-spin-slow" />
                        </div>
                        <span className="text-xs font-bold text-amber-300">Waitlist Queue</span>
                        <p className="text-[11px] text-slate-500 mt-1 max-w-[160px]">
                          QR code generates upon confirmed promotion.
                        </p>
                      </div>
                    ) : (
                      <div className="py-6 text-center text-slate-500 text-xs">
                        Registration cancelled
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {confirmCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 border border-white/15 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-bold text-white">Cancel Registration?</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              Are you sure you want to cancel your registration for{' '}
              <strong className="text-white">&ldquo;{confirmCancelModal.event.title}&rdquo;</strong>?
              Your spot will be immediately offered to waitlisted students.
            </p>

            <div className="flex items-center justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={() => setConfirmCancelModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
              >
                Keep My Spot
              </button>
              <button
                type="button"
                disabled={cancellingId === confirmCancelModal.id}
                onClick={handleCancelRegistration}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-lg shadow-rose-600/30"
              >
                {cancellingId === confirmCancelModal.id ? 'Cancelling...' : 'Yes, Cancel Pass'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}