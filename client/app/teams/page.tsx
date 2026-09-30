'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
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
    <section className="mt-6 rounded border border-blue-300 bg-blue-50 p-4">
      <h2 className="font-medium">Invitations for you</h2>
      <ul className="mt-3 space-y-3">
        {invitations.map((inv) => (
          <li key={inv.id} className="flex items-center justify-between gap-3">
            <div className="text-sm">
              <p>
                <span className="font-medium">{inv.invitedBy.name}</span> invited you to
                join <span className="font-medium">{inv.team.name}</span>
              </p>
              <p className="text-gray-500">{inv.team.event.title}</p>
            </div>
            <div className="flex gap-2">
              <button
                disabled={busyId === inv.id}
                onClick={() => respond(inv.id, 'accept')}
                className="rounded bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
              >
                Accept
              </button>
              <button
                disabled={busyId === inv.id}
                onClick={() => respond(inv.id, 'decline')}
                className="rounded border px-3 py-1.5 text-sm disabled:opacity-50"
              >
                Decline
              </button>
            </div>
          </li>
        ))}
      </ul>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
}

function TeamCard({ team, onChanged }: { team: Team; onChanged: () => void }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isForming = team.status === 'FORMING';
  const isRegistered = team.registrations.length > 0;
  const minSize = team.event.minTeamSize ?? 1;
  const canLock = team.members.length >= minSize;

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
      setNotice(`Invitation sent to ${target}`);
    });
  }

  return (
    <div className="rounded border p-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-medium">{team.name}</h2>
          <p className="text-sm text-gray-500">{team.event.title}</p>
        </div>
        <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium">
          {isRegistered ? `REGISTERED (${team.registrations[0].status})` : team.status}
        </span>
      </div>

      <p className="mt-3 text-sm text-gray-500">
        Members ({team.members.length}
        {team.event.maxTeamSize ? ` / ${team.event.maxTeamSize}` : ''}
        {team.event.minTeamSize ? `, minimum ${team.event.minTeamSize}` : ''})
      </p>
      <ul className="mt-1 space-y-1">
        {team.members.map((m) => (
          <li key={m.id} className="flex items-center justify-between text-sm">
            <span>
              {m.user.name} <span className="text-gray-500">({m.user.email})</span>
            </span>
            {isForming && (
              <button
                disabled={busy}
                onClick={() =>
                  run(() =>
                    apiFetch(`/api/teams/${team.id}/members/${m.userId}`, {
                      method: 'DELETE',
                    }),
                  )
                }
                className="text-xs text-red-600 disabled:opacity-50"
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>

      {team.invitations.length > 0 && (
        <div className="mt-3">
          <p className="text-sm text-gray-500">Waiting for a reply</p>
          <ul className="mt-1 space-y-1">
            {team.invitations.map((inv) => (
              <li key={inv.id} className="text-sm text-gray-600">
                {inv.invitedUser.name}{' '}
                <span className="text-gray-500">({inv.invitedUser.email})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isForming && (
        <form onSubmit={handleInvite} className="mt-3 flex gap-2">
          <input
            type="email"
            placeholder="Teammate's email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="rounded bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            Invite
          </button>
        </form>
      )}

      {notice && <p className="mt-3 text-sm text-green-700">{notice}</p>}
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-4 flex items-center gap-3">
        {isForming && (
          <>
            <button
              disabled={busy || !canLock}
              onClick={() =>
                run(() => apiFetch(`/api/teams/${team.id}/lock`, { method: 'PATCH' }))
              }
              className="rounded bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50"
            >
              Lock team
            </button>
            {!canLock && (
              <span className="text-xs text-gray-500">
                Needs at least {minSize} members who have accepted to lock.
              </span>
            )}
          </>
        )}

        {team.status === 'LOCKED' && !isRegistered && (
          <button
            disabled={busy}
            onClick={() =>
              run(() => apiFetch(`/api/teams/${team.id}/register`, { method: 'POST' }))
            }
            className="rounded bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          >
            Register team
          </button>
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
        apiFetch('/api/teams/mine'),
        apiFetch('/api/invitations/mine'),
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
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Teams</h1>
        <Link href="/events" className="text-sm underline">
          Browse events
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <InvitationsPanel invitations={invitations} onChanged={load} />

      {loading ? (
        <p className="mt-6 text-gray-500">Loading...</p>
      ) : teams.length === 0 ? (
        <p className="mt-6 text-gray-500">
          You are not on any teams yet. Create one from a team event on the events page,
          or accept an invitation above.
        </p>
      ) : (
        <div className="mt-6 space-y-4">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} onChanged={load} />
          ))}
        </div>
      )}
    </main>
  );
}