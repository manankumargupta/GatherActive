'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const [message, setMessage] = useState<string | null>(null);
  const [teamFormEventId, setTeamFormEventId] = useState<string | null>(null);
  const [teamName, setTeamName] = useState('');

  async function loadEvents(searchTerm: string) {
    setLoading(true);
    setError(null);
    try {
      const query = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const data = await apiFetch(`/api/events${query}`);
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
      // Not logged in or the request failed: leave the buttons in their default state.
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
    setMessage(null);
    try {
      const result = await apiFetch(`/api/events/${eventId}/registrations`, {
        method: 'POST',
      });
      setRegisteredIds((prev) => new Set(prev).add(eventId));
      setMessage(
        result.status === 'WAITLISTED'
          ? "You've been added to the waitlist."
          : 'Registered successfully!',
      );
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setRegisteringId(null);
    }
  }

  async function handleCreateTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!teamFormEventId || !teamName.trim()) return;
    setMessage(null);
    try {
      await apiFetch('/api/teams', {
        method: 'POST',
        body: JSON.stringify({ eventId: teamFormEventId, name: teamName.trim() }),
      });
      router.push('/teams');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not create team');
    }
  }

  return (
    <main className="p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Discover Events</h1>
        <Link href="/teams" className="text-sm underline">
          My teams
        </Link>
      </div>

      <form onSubmit={handleSearchSubmit} className="mt-6 flex gap-2">
        <input
          type="text"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-sm rounded-lg border px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Search
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-4 text-sm text-blue-600">{message}</p>}

      {loading ? (
        <p className="mt-6 text-gray-500">Loading...</p>
      ) : events.length === 0 ? (
        <p className="mt-6 text-gray-500">No events found.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {events.map((event) => (
            <div key={event.id} className="rounded-xl border bg-white p-5 shadow-sm transition hover:shadow-md">
              <h2 className="text-lg font-semibold text-gray-900">{event.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{event.description}</p>
              <p className="mt-2 text-sm text-gray-500">
                {new Date(event.startsAt).toLocaleString()} –{' '}
                {new Date(event.endsAt).toLocaleString()}
              </p>
              {event.venue && (
                <p className="text-sm text-gray-500">Venue: {event.venue.name}</p>
              )}
              <p className="text-sm text-gray-500">By {event.organizer.name}</p>
              <p className="text-sm text-gray-500">Capacity: {event.capacity}</p>
              {event.isTeamEvent && (
                <p className="text-sm text-gray-500">
                  Team event
                  {event.minTeamSize || event.maxTeamSize
                    ? ` · ${event.minTeamSize ?? 1}–${event.maxTeamSize ?? '∞'} members`
                    : ''}
                </p>
              )}

              {registeredIds.has(event.id) ? (
                <button
                  disabled
                  className="mt-3 rounded bg-black px-3 py-1.5 text-sm text-white opacity-50"
                >
                  Registered
                </button>
              ) : event.isTeamEvent ? (
                teamFormEventId === event.id ? (
                  <form onSubmit={handleCreateTeam} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      placeholder="Team name"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full rounded border px-3 py-1.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded bg-black px-3 py-1.5 text-sm text-white"
                    >
                      Create
                    </button>
                  </form>
                ) : (
                  <button
                    onClick={() => {
                      setTeamFormEventId(event.id);
                      setTeamName('');
                    }}
                    className="mt-3 rounded bg-black px-3 py-1.5 text-sm text-white"
                  >
                    Create Team
                  </button>
                )
              ) : (
                <button
                  onClick={() => handleRegister(event.id)}
                  disabled={registeringId === event.id}
                  className="mt-3 rounded bg-black px-3 py-1.5 text-sm text-white disabled:opacity-50"
                >
                  {registeringId === event.id ? 'Registering...' : 'Register'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  );
}