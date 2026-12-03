'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  UserPlus, 
  Crown, 
  Lock, 
  ShieldCheck, 
  Check, 
  X, 
  Send, 
  AlertCircle, 
  Sparkles, 
  Calendar, 
  Ticket, 
  Clock, 
  ArrowRight,
  UserCheck,
  UserX,
  Mail
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface TeamMember {
  id: string;
  userId: string;
  user: { id: string; name: string; email: string };
}

interface PendingInvitation {
  id: string;
  invitedUser: { id: string; name: string; email: string };
}

interface Team {
  id: string;
  name: string;
  status: 'FORMING' | 'LOCKED' | 'DISBANDED';
  event: {
    id: string;
    title: string;
    minTeamSize: number | null;
    maxTeamSize: number | null;
  };
  members: TeamMember[];
  registrations: { id: string; status: string; userId: string }[];
  invitations: PendingInvitation[];
}

interface MyInvitation {
  id: string;
  team: { id: string; name: string; event: { id: string; title: string } };
  invitedBy: { id: string; name: string; email: string };
}

function InvitationsPanel({
  invitations,
  onChanged,
}: {
  invitations: MyInvitation[];
  onChanged: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function respond(id: string, action: 'accept' | 'decline') {
    setBusyId(id);
    setError(null);
    try {
      await apiFetch(`/api/invitations/${id}/${action}`, { method: 'POST' });
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyId(null);
    }
  }

  if (invitations.length === 0) return null;

  return (
    <section className="mb-8 rounded-3xl p-6 glass-card border border-purple-500/30 bg-purple-950/20 relative overflow-hidden animate-in fade-in duration-200">
      <div className="flex items-center gap-2.5 text-purple-300 font-bold text-sm mb-3">
        <Sparkles className="w-4 h-4 text-purple-400" />
        <span>Squad Invitations Waiting for You</span>
        <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-200 text-xs border border-purple-500/40">
          {invitations.length}
        </span>
      </div>

      <ul className="space-y-3">
        {invitations.map((inv) => (
          <li
            key={inv.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-purple-500/30 transition-all"
          >
            <div>
              <p className="text-sm text-white">
                <strong className="text-purple-300">{inv.invitedBy.name}</strong> invited you to join squad{' '}
                <strong className="text-white">&ldquo;{inv.team.name}&rdquo;</strong>
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>{inv.team.event.title}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                disabled={busyId === inv.id}
                onClick={() => respond(inv.id, 'accept')}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Accept</span>
              </button>
              <button
                disabled={busyId === inv.id}
                onClick={() => respond(inv.id, 'decline')}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs font-semibold transition-all disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Decline</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
    </section>
  );
}

function TeamCard({ team, onChanged }: { team: Team; onChanged: () => void }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isForming = team.status === 'FORMING';
  const isLocked = team.status === 'LOCKED';
  const isRegistered = team.registrations.length > 0;
  const minSize = team.event.minTeamSize ?? 1;
  const maxSize = team.event.maxTeamSize;
  const canLock = team.members.length >= minSize;
  const isFull = maxSize ? team.members.length >= maxSize : false;

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const target = email.trim();
    if (!target) return;
    await run(async () => {
      await apiFetch(`/api/teams/${team.id}/invitations`, {
        method: 'POST',
        body: JSON.stringify({ email: target }),
      });
      setEmail('');
      setNotice(`Invitation dispatched to ${target}`);
    });
  }

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/10 transition-all hover:border-purple-500/30">
      {/* Team Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-purple-600/30 shrink-0">
            {team.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">{team.name}</h2>
            </div>
            <Link
              href="/events"
              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 mt-0.5"
            >
              <Calendar className="w-3 h-3" />
              <span>{team.event.title}</span>
            </Link>
          </div>
        </div>

        {/* Status Badge */}
        <div>
          {isRegistered ? (
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              REGISTERED ({team.registrations[0]?.status || 'CONFIRMED'})
            </span>
          ) : isLocked ? (
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              ROSTER LOCKED
            </span>
          ) : (
            <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-warning flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              FORMING ROSTER
            </span>
          )}
        </div>
      </div>

      {/* Capacity & Progress */}
      <div className="mt-5 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>
            Roster: <strong className="text-white">{team.members.length}</strong>
            {maxSize ? ` / ${maxSize} members` : ' members'}
          </span>
          <span className="text-[11px]">
            {minSize > 1 ? `Minimum required: ${minSize}` : 'Solo / Team ready'}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isRegistered
                ? 'bg-emerald-500'
                : canLock
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500'
                : 'bg-amber-500'
            }`}
            style={{
              width: `${Math.min(100, (team.members.length / (maxSize || Math.max(minSize, 4))) * 100)}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Members Grid / List */}
      <div className="mt-5">
        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-2.5">
          Active Teammates
        </span>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {team.members.map((m, idx) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                  {idx === 0 ? <Crown className="w-4 h-4 text-amber-400" /> : m.user.name[0]}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {m.user.name}
                    {idx === 0 && <span className="ml-1 text-[10px] text-amber-400 font-normal">(Captain)</span>}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{m.user.email}</p>
                </div>
              </div>

              {isForming && idx !== 0 && (
                <button
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      apiFetch(`/api/teams/${team.id}/members/${m.userId}`, {
                        method: 'DELETE',
                      }),
                    )
                  }
                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors disabled:opacity-50"
                  title="Remove from squad"
                >
                  <UserX className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Pending Outgoing Invitations */}
      {team.invitations.length > 0 && (
        <div className="mt-4 p-3 rounded-xl bg-slate-900/60 border border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-2">
            <Mail className="w-3.5 h-3.5 text-purple-400" />
            <span>Pending Teammate Invitations</span>
          </div>
          <div className="space-y-1">
            {team.invitations.map((inv) => (
              <div key={inv.id} className="text-xs text-slate-300 flex items-center justify-between">
                <span>{inv.invitedUser.name} ({inv.invitedUser.email})</span>
                <span className="text-[10px] text-amber-400 font-semibold px-2 py-0.5 rounded bg-amber-500/10">
                  Invited
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Invite Teammate Input (When forming) */}
      {isForming && !isFull && (
        <form onSubmit={handleInvite} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              placeholder="Teammate's college email address..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy || !email.trim()}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 transition-all shadow-md shadow-purple-600/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Invite</span>
          </button>
        </form>
      )}

      {notice && <p className="mt-3 text-xs text-emerald-400 font-medium">{notice}</p>}
      {error && <p className="mt-3 text-xs text-rose-400 font-medium">{error}</p>}

      {/* Squad Actions (Lock and Register) */}
      <div className="mt-5 pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-3">
        {isForming && (
          <div className="flex items-center gap-3">
            <button
              disabled={busy || !canLock}
              onClick={() =>
                run(() => apiFetch(`/api/teams/${team.id}/lock`, { method: 'PATCH' }))
              }
              className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-200 text-xs font-bold flex items-center gap-1.5 disabled:opacity-40 transition-all shadow-md"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock Squad Roster</span>
            </button>
            {!canLock && (
              <span className="text-[11px] text-amber-400/90 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Requires {minSize} accepted members to lock.</span>
              </span>
            )}
          </div>
        )}

        {isLocked && !isRegistered && (
          <button
            disabled={busy}
            onClick={() =>
              run(() => apiFetch(`/api/teams/${team.id}/register`, { method: 'POST' }))
            }
            className="px-5 py-2.5 rounded-xl gradient-button text-xs font-bold flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-indigo-600/30"
          >
            <Ticket className="w-4 h-4" />
            <span>Register Squad for Event</span>
          </button>
        )}

        {isRegistered && (
          <Link
            href="/student/registrations"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
          >
            <span>View Squad FastPass Ticket</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [invitations, setInvitations] = useState<MyInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [teamData, inviteData] = await Promise.all([
        apiFetch<Team[]>('/api/teams/mine'),
        apiFetch<MyInvitation[]>('/api/invitations/mine'),
      ]);
      setTeams(teamData);
      setInvitations(inviteData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load teams');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Users className="w-4 h-4" />
            <span>Squad Matchmaking Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            My Campus Squads
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Coordinate teammates, invite college friends, and register collectively for hackathons & fests.
          </p>
        </div>

        <Link
          href="/events"
          className="px-4 py-2.5 rounded-xl gradient-button text-xs font-bold flex items-center gap-2 self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>Find Team Events</span>
        </Link>
      </div>

      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Invitations Alert Banner */}
      <div className="mt-8">
        <InvitationsPanel invitations={invitations} onChanged={load} />
      </div>

      {/* Teams List */}
      {loading ? (
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-64 rounded-3xl glass-card animate-shimmer"></div>
          ))}
        </div>
      ) : teams.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-3xl border border-white/10 mt-6">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No active squads</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            You haven&apos;t joined or created any squads yet. Browse team events to assemble your first squad!
          </p>
          <Link
            href="/events"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-button text-xs font-bold"
          >
            <span>Browse Team Events</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} onChanged={load} />
          ))}
        </div>
      )}
    </main>
  );
}