'use client';

import { useEffect, useState } from 'react';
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

  async function loadPending() {
    setLoading(true);
    try {
      const data = await apiFetch('/api/events/pending');
      setEvents(data);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPending();
  }, []);

  async function handleDecision(id: string, status: 'APPROVED' | 'REJECTED') {
    setActionError(null);
    try {
      await apiFetch(`/api/events/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action failed');
    }
  }

  return (
    <main className="p-6">
      <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      <p className="mt-2 text-gray-600">Approve or reject pending events.</p>

      {actionError && <p className="mt-4 text-sm text-red-600">{actionError}</p>}

      {loading ? (
        <p className="mt-6 text-gray-500">Loading...</p>
      ) : events.length === 0 ? (
        <p className="mt-6 text-gray-500">No pending events.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {events.map((event) => (
            <div key={event.id} className="rounded border p-4">
              <h2 className="text-lg font-medium">{event.title}</h2>
              <p className="mt-1 text-sm text-gray-600">{event.description}</p>
              <p className="mt-2 text-sm text-gray-500">
                By {event.organizer.name} ({event.organizer.email})
              </p>
              <p className="text-sm text-gray-500">
                {new Date(event.startsAt).toLocaleString()} –{' '}
                {new Date(event.endsAt).toLocaleString()} · Capacity: {event.capacity}
              </p>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => handleDecision(event.id, 'APPROVED')}
                  className="rounded bg-green-600 px-3 py-1.5 text-sm text-white"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleDecision(event.id, 'REJECTED')}
                  className="rounded bg-red-600 px-3 py-1.5 text-sm text-white"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}