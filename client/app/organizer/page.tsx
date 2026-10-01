'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';

interface MyEvent {
  id: string;
  title: string;
  status: string;
  startsAt: string;
}

export default function OrganizerDashboard() {
  const [events, setEvents] = useState<MyEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    try {
      setEvents(await apiFetch('/api/events/mine'));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string, title: string) {
    const confirmed = window.confirm(
      `Delete "${title}"? This cannot be undone, and will remove any registrations tied to it.`,
    );
    if (!confirmed) return;

    setDeletingId(id);
    setError(null);
    try {
      await apiFetch(`/api/events/${id}`, { method: 'DELETE' });
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-3xl font-bold tracking-tight">Organizer Dashboard</h1>
      <p className="mt-2 text-gray-500">
        Create events, track registrations, and check attendees in.
      </p>

      <Link
        href="/organizer/events/new"
        className="mt-6 inline-block rounded bg-black px-4 py-2 text-white"
      >
        + Create Event
      </Link>

      <h2 className="mt-8 text-lg font-medium">Your events</h2>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="mt-3 text-gray-500">Loading...</p>
      ) : events.length === 0 ? (
        <p className="mt-3 text-gray-500">You have not created any events yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {events.map((event) => (
            <li
              key={event.id}
              className="flex items-center justify-between rounded border p-3"
            >
              <div>
                <p className="font-medium">{event.title}</p>
                <p className="text-sm text-gray-500">
                  {new Date(event.startsAt).toLocaleString()} · {event.status}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {event.status === 'APPROVED' && (
                  <Link
                    href={`/organizer/events/${event.id}/checkin`}
                    className="rounded border px-3 py-1.5 text-sm"
                  >
                    Check-in
                  </Link>
                )}
                <button
                  onClick={() => handleDelete(event.id, event.title)}
                  disabled={deletingId === event.id}
                  className="rounded border border-red-300 px-3 py-1.5 text-sm text-red-600 disabled:opacity-50"
                >
                  {deletingId === event.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}