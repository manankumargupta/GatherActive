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

  useEffect(() => {
    async function load() {
      try {
        setEvents(await apiFetch('/api/events/mine'));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load events');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-semibold">Organizer Dashboard</h1>
      <p className="mt-2 text-gray-600">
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
              {event.status === 'APPROVED' && (
                <Link
                  href={`/organizer/events/${event.id}/checkin`}
                  className="rounded border px-3 py-1.5 text-sm"
                >
                  Check-in
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}