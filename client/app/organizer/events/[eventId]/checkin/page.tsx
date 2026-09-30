'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiFetch } from '@/lib/api';

interface AttendanceRow {
  registrationId: string;
  user: { id: string; name: string; email: string };
  teamName: string | null;
  present: boolean;
  scannedAt: string | null;
}

interface AttendanceData {
  event: { id: string; title: string };
  total: number;
  present: number;
  rows: AttendanceRow[];
}

interface ScanResult {
  ok: boolean;
  text: string;
}

export default function CheckInPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [data, setData] = useState<AttendanceData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [token, setToken] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      setData(await apiFetch(`/api/events/${eventId}/attendance`));
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load attendance');
    }
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleScan(e: React.FormEvent) {
    e.preventDefault();
    const value = token.trim();
    if (!value) return;

    setScanning(true);
    setResult(null);
    try {
      const res = await apiFetch('/api/attendance/scan', {
        method: 'POST',
        body: JSON.stringify({ qrToken: value }),
      });
      const who = `${res.user.name}${res.teamName ? ` (${res.teamName})` : ''}`;
      setResult({
        ok: true,
        text:
          res.event.id === eventId
            ? `Checked in: ${who}`
            : `Checked in: ${who}, but this code was for "${res.event.title}", not this event`,
      });
      await load();
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : 'Scan failed' });
    } finally {
      setScanning(false);
      setToken('');
      inputRef.current?.focus();
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link href="/organizer" className="text-sm underline">
        Back to dashboard
      </Link>

      <h1 className="mt-3 text-2xl font-semibold">
        {data ? `Check-in: ${data.event.title}` : 'Check-in'}
      </h1>

      {data && (
        <p className="mt-1 text-gray-600">
          {data.present} of {data.total} confirmed attendees checked in
        </p>
      )}

      <form onSubmit={handleScan} className="mt-6 flex gap-2">
        <input
          ref={inputRef}
          autoFocus
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Scan or paste a QR code, then press Enter"
          className="w-full rounded border px-3 py-2 font-mono text-sm"
        />
        <button
          type="submit"
          disabled={scanning}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          Check in
        </button>
      </form>

      {result && (
        <p
          className={`mt-3 rounded p-3 text-sm ${
            result.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
        >
          {result.text}
        </p>
      )}

      {loadError && <p className="mt-4 text-sm text-red-600">{loadError}</p>}

      {data && (
        <table className="mt-6 w-full text-left text-sm">
          <thead>
            <tr className="border-b text-gray-500">
              <th className="py-2 font-medium">Attendee</th>
              <th className="py-2 font-medium">Team</th>
              <th className="py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-gray-500">
                  No confirmed registrations yet.
                </td>
              </tr>
            ) : (
              data.rows.map((row) => (
                <tr key={row.registrationId} className="border-b">
                  <td className="py-2">
                    {row.user.name}
                    <span className="block text-xs text-gray-500">{row.user.email}</span>
                  </td>
                  <td className="py-2">{row.teamName ?? '-'}</td>
                  <td className="py-2">
                    {row.present ? (
                      <span className="text-green-700">
                        Present
                        {row.scannedAt
                          ? ` · ${new Date(row.scannedAt).toLocaleTimeString()}`
                          : ''}
                      </span>
                    ) : (
                      <span className="text-gray-500">Not yet</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}