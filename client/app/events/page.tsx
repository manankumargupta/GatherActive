'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  Calendar, 
  MapPin, 
  Users, 
  Ticket, 
  Flame, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  ArrowRight,
  Filter,
  Layers,
  X
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface PublicEvent {
  id: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  isTeamEvent: boolean;
  minTeamSize: number | null;
  maxTeamSize: number | null;
  venue?: { name: string } | null;
  category?: { name: string } | null;
  organizer: { name: string };
}

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [teamModalEvent, setTeamModalEvent] = useState<PublicEvent | null>(null);
  const [teamName, setTeamName] = useState('');
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'solo' | 'team'>('all');

  async function loadEvents(searchTerm: string) {
    setLoading(true);
    setError(null);
    try {
      const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const data = await apiFetch<PublicEvent[]>(`/api/events${query}`);
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  async function loadMyRegistrations() {
    try {
      const regs: { eventId: string; status: string }[] = await apiFetch(
        '/api/registrations/mine',
      );
      setRegisteredIds(
        new Set(regs.filter((r) => r.status !== 'CANCELLED').map((r) => r.eventId)),
      );
    } catch {
      // User is not logged in: keep registeredIds empty
    }
  }

  useEffect(() => {
    loadEvents('');
    loadMyRegistrations();
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadEvents(search);
  }

  async function handleRegister(eventId: string) {
    setRegisteringId(eventId);
    setFeedback(null);
    try {
      const result = await apiFetch(`/api/events/${eventId}/registrations`, {
        method: 'POST',
      });
      setRegisteredIds((prev) => new Set(prev).add(eventId));
      setFeedback({
        type: 'success',
        message: result.status === 'WAITLISTED'
          ? "You've been added to the waitlist! We will notify you when a spot frees up."
          : '🎉 You are registered! Your FastPass QR Ticket is ready in My Tickets.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Registration failed',
      });
    } finally {
      setRegisteringId(null);
    }
  }

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!teamModalEvent || !teamName.trim()) return;
    setCreatingTeam(true);
    setFeedback(null);
    try {
      await apiFetch('/api/teams', {
        method: 'POST',
        body: JSON.stringify({ eventId: teamModalEvent.id, name: teamName.trim() }),
      });
      setTeamModalEvent(null);
      setTeamName('');
      router.push('/teams');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not create squad',
      });
      setCreatingTeam(false);
    }
  }

  const filteredEvents = events.filter((e) => {
    if (filterType === 'solo') return !e.isTeamEvent;
    if (filterType === 'team') return e.isTeamEvent;
    return true;
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1.5">
            <Flame className="w-4 h-4 text-pink-500 animate-pulse" />
            <span>Campus Event Directory</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Discover & Join Events
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Register for university hackathons, guest keynotes, sports battles, and club fests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/teams"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass-card text-xs font-bold text-slate-200 hover:text-white hover:border-indigo-500/40 transition-all"
          >
            <Users className="w-4 h-4 text-purple-400" />
            <span>My Squads</span>
          </Link>
          <Link
            href="/student/registrations"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-button text-xs font-bold transition-all"
          >
            <Ticket className="w-4 h-4" />
            <span>My QR Tickets</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="mt-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by event title, club, or keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filter Type Segmented Control */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-white/10">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterType === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Events ({events.length})
          </button>
          <button
            onClick={() => setFilterType('solo')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterType === 'solo'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Solo ({events.filter((e) => !e.isTeamEvent).length})
          </button>
          <button
            onClick={() => setFilterType('team')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              filterType === 'team'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Squads ({events.filter((e) => e.isTeamEvent).length})
          </button>
        </div>
      </div>

      {/* Alerts / Feedback Message */}
      {feedback && (
        <div
          className={`mt-6 p-4 rounded-2xl flex items-center justify-between border backdrop-blur-md animate-in fade-in duration-200 ${
            feedback.type === 'success'
              ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <p className="text-sm font-medium">{feedback.message}</p>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Events Grid */}
      {loading ? (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-3xl glass-card animate-shimmer"></div>
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="mt-12 text-center py-20 glass-card rounded-3xl border border-white/10">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No events found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search terms or clearing filters to see all upcoming events.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setFilterType('all');
              loadEvents('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => {
            const isRegistered = registeredIds.has(event.id);
            const isSquad = event.isTeamEvent;

            return (
              <div
                key={event.id}
                className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden group border border-white/10"
              >
                {/* Visual accent top line */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 transition-opacity ${
                    isRegistered
                      ? 'bg-emerald-500 opacity-100'
                      : isSquad
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-500 opacity-70 group-hover:opacity-100'
                      : 'bg-gradient-to-r from-indigo-500 to-cyan-500 opacity-70 group-hover:opacity-100'
                  }`}
                ></div>

                <div>
                  {/* Tags */}
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-cyan">
                      {event.category?.name || 'General Event'}
                    </span>

                    {isRegistered ? (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-live flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Registered
                      </span>
                    ) : isSquad ? (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-squad flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Squad ({event.minTeamSize ?? 1}–{event.maxTeamSize ?? '∞'})
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-white/10">
                        Solo Pass
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1 mb-2">
                    {event.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4">
                    {event.description}
                  </p>
                </div>

                {/* Event Metadata */}
                <div>
                  <div className="space-y-2 py-3 border-t border-white/5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span>
                        {new Date(event.startsAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {event.venue && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span className="truncate">{event.venue.name}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-400">
                        Lead: <strong className="text-slate-300">{event.organizer.name}</strong>
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        Limit: <strong className="text-slate-200">{event.capacity}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-4 pt-3 border-t border-white/5">
                    {isRegistered ? (
                      <Link
                        href="/student/registrations"
                        className="w-full py-2.5 px-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 hover:bg-emerald-500/25 transition-all"
                      >
                        <Ticket className="w-4 h-4" />
                        <span>View FastPass Ticket</span>
                      </Link>
                    ) : isSquad ? (
                      <button
                        onClick={() => {
                          setTeamModalEvent(event);
                          setTeamName('');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all active:scale-[0.99]"
                      >
                        <Users className="w-4 h-4" />
                        <span>Assemble Squad</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRegister(event.id)}
                        disabled={registeringId === event.id}
                        className="w-full py-2.5 px-4 rounded-xl gradient-button text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all active:scale-[0.99]"
                      >
                        {registeringId === event.id ? (
                          <span>Reserving Spot...</span>
                        ) : (
                          <>
                            <Ticket className="w-4 h-4" />
                            <span>Register Solo</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Assemble Squad Modal */}
      {teamModalEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 border border-white/15 shadow-2xl relative">
            <button
              onClick={() => setTeamModalEvent(null)}
              className="absolute top-5 right-5 p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Create Squad</h3>
                <p className="text-xs text-purple-300">{teamModalEvent.title}</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-2 mb-4 leading-relaxed">
              Name your squad. Once formed, you can invite your campus friends by email and lock your roster to register together.
            </p>

            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Squad Name
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder="e.g. CyberKnights, GlitchHunters"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>Minimum squad size:</span>
                  <span className="font-semibold text-slate-200">{teamModalEvent.minTeamSize ?? 1} members</span>
                </div>
                <div className="flex justify-between">
                  <span>Maximum squad size:</span>
                  <span className="font-semibold text-slate-200">{teamModalEvent.maxTeamSize ?? 'Unlimited'} members</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setTeamModalEvent(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingTeam || !teamName.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold disabled:opacity-50 transition-all shadow-lg shadow-purple-600/30"
                >
                  {creatingTeam ? 'Creating Squad...' : 'Assemble Squad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}