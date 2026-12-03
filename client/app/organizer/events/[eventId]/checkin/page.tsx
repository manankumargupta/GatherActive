'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  QrCode, 
  ArrowLeft, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Clock, 
  Sparkles, 
  RotateCw,
  Check,
  UserCheck,
  Camera
} from 'lucide-react';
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
  const [searchAttendee, setSearchAttendee] = useState('');
  const [filterState, setFilterState] = useState<'all' | 'present' | 'pending'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<AttendanceData>(`/api/events/${eventId}/attendance`);
      setData(res);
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
      const who = `${res.user.name}${res.teamName ? ` (Squad: ${res.teamName})` : ''}`;
      setResult({
        ok: true,
        text:
          res.event.id === eventId
            ? `Verified & Checked in: ${who}`
            : `Checked in: ${who}, but note: this token was for event "${res.event.title}"`,
      });
      await load();
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : 'Scan failed: Invalid or expired code' });
    } finally {
      setScanning(false);
      setToken('');
      inputRef.current?.focus();
    }
  }

  const rows = data?.rows || [];
  const filteredRows = rows.filter((r) => {
    const matchesSearch =
      r.user.name.toLowerCase().includes(searchAttendee.toLowerCase()) ||
      r.user.email.toLowerCase().includes(searchAttendee.toLowerCase()) ||
      (r.teamName && r.teamName.toLowerCase().includes(searchAttendee.toLowerCase()));

    if (!matchesSearch) return false;
    if (filterState === 'present') return r.present;
    if (filterState === 'pending') return !r.present;
    return true;
  });

  const percentage = data && data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="pb-6 border-b border-white/10">
        <Link
          href="/organizer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Organizer HQ</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider inline-flex items-center gap-1.5 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Live Scanner Station
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {data ? `Check-in: ${data.event.title}` : 'Check-in Station'}
            </h1>
          </div>

          <button
            onClick={() => load()}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-colors self-start sm:self-auto"
            title="Refresh Roster"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress & Live Scanner Box */}
      <div className="grid lg:grid-cols-3 gap-6 mt-8">
        
        {/* Scanner Form */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 sm:p-8 border border-white/10">
          <div className="flex items-center gap-2 mb-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <QrCode className="w-4 h-4" />
            <span>FastPass Barcode / QR Scan</span>
          </div>

          <p className="text-xs text-slate-400 mb-6">
            Focus the scanner gun or paste the student&apos;s FastPass token code below and press Enter.
          </p>

          <form onSubmit={handleScan} className="flex gap-2">
            <div className="relative flex-1">
              <QrCode className="w-5 h-5 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                autoFocus
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Scan or paste FastPass QR token..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-indigo-500 transition-colors shadow-inner"
              />
            </div>
            <button
              type="submit"
              disabled={scanning || !token.trim()}
              className="px-6 py-3 rounded-2xl gradient-button text-xs font-bold disabled:opacity-50 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/30 shrink-0"
            >
              {scanning ? (
                <span>Scanning...</span>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Admit</span>
                </>
              )}
            </button>
          </form>

          {/* Result Alert Banner */}
          {result && (
            <div
              className={`mt-5 p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in duration-150 ${
                result.ok
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
              }`}
            >
              {result.ok ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span className="text-sm font-semibold">{result.text}</span>
            </div>
          )}

          {loadError && (
            <div className="mt-5 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <span>{loadError}</span>
            </div>
          )}
        </div>

        {/* Live Attendance Metric Card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Venue Check-In Pulse
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-white">{data?.present ?? 0}</span>
              <span className="text-sm text-slate-400 font-semibold">/ {data?.total ?? 0} RSVP&apos;d</span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden mt-4">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
              <span>{percentage}% Venue Admitted</span>
              <span>{(data?.total ?? 0) - (data?.present ?? 0)} Awaiting</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 text-[11px] text-slate-500">
            Attendance updates in real-time. Each QR token is single-use and tamper-proof.
          </div>
        </div>
      </div>

      {/* Attendee Roster Table */}
      <div className="mt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>Attendee Roster</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
              {filteredRows.length}
            </span>
          </h2>

          <div className="flex items-center gap-3">
            {/* Filter buttons */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-white/10 text-xs">
              <button
                onClick={() => setFilterState('all')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterState === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterState('present')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterState === 'present' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Present
              </button>
              <button
                onClick={() => setFilterState('pending')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  filterState === 'pending' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Awaiting
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search attendee or squad..."
                value={searchAttendee}
                onChange={(e) => setSearchAttendee(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card rounded-3xl border border-white/10 overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/5 text-slate-400">
                <th className="py-3 px-5 font-semibold">Attendee</th>
                <th className="py-3 px-5 font-semibold">Squad / Team</th>
                <th className="py-3 px-5 font-semibold">Check-In Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 text-center text-slate-500">
                    No matching attendees found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.registrationId} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-bold text-white">{row.user.name}</div>
                      <div className="text-[11px] text-slate-400">{row.user.email}</div>
                    </td>
                    <td className="py-3 px-5 text-slate-300">
                      {row.teamName ? (
                        <span className="font-semibold text-purple-300 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {row.teamName}
                        </span>
                      ) : (
                        <span className="text-slate-500">Solo RSVP</span>
                      )}
                    </td>
                    <td className="py-3 px-5">
                      {row.present ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Checked In
                          {row.scannedAt && (
                            <span className="font-normal text-slate-400 text-[10px]">
                              ({new Date(row.scannedAt).toLocaleTimeString()})
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3" />
                          Not yet scanned
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}