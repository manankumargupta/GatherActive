'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { apiFetch } from '@/lib/api';

interface MyRegistration {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED';
  qrToken: string;
  event: { id: string; title: string; startsAt: string; endsAt: string };
  team: { name: string } | null;
  attendance: { status: 'PRESENT' | 'ABSENT'; scannedAt: string | null } | null;
}

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState<MyRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setRegistrations(await apiFetch('/api/registrations/mine'));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load registrations');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Registrations</h1>
        <Link href="/events" className="text-sm underline">
          Browse events
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <p className="mt-6 text-gray-500">Loading...</p>
      ) : registrations.length === 0 ? (
        <p className="mt-6 text-gray-500">You have not registered for any events yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {registrations.map((reg) => {
            const checkedIn = reg.attendance?.status === 'PRESENT';
            return (
              <div
                key={reg.id}
                className={`rounded border p-4 ${reg.status === 'CANCELLED' ? 'opacity-50' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-medium">{reg.event.title}</h2>
                    <p className="text-sm text-gray-500">
                      {new Date(reg.event.startsAt).toLocaleString()}
                    </p>
                    {reg.team && (
                      <p className="text-sm text-gray-500">Team: {reg.team.name}</p>
                    )}
                  </div>
                  <span className="rounded bg-gray-100 px-2 py-1 text-xs font-medium">
                    {reg.status}
                  </span>
                </div>

                {reg.status === 'CONFIRMED' && checkedIn && (
                  <p className="mt-4 rounded bg-green-50 p-3 text-sm text-green-700">
                    Checked in
                    {reg.attendance?.scannedAt
                      ? ` at ${new Date(reg.attendance.scannedAt).toLocaleString()}`
                      : ''}
                  </p>
                )}

                {reg.status === 'CONFIRMED' && !checkedIn && (
                  <div className="mt-4 flex items-center gap-4">
                    <div className="rounded bg-white p-3">
                      <QRCodeSVG value={reg.qrToken} size={140} />
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>Show this code at the venue to check in.</p>
                      <p className="mt-2 break-all font-mono text-xs text-gray-400">
                        {reg.qrToken}
                      </p>
                    </div>
                  </div>
                )}

                {reg.status === 'WAITLISTED' && (
                  <p className="mt-4 text-sm text-gray-600">
                    You are on the waitlist. A QR code appears only for confirmed
                    registrations.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}