'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Ticket, 
  Users, 
  Calendar, 
  Sparkles, 
  ArrowRight, 
  Flame, 
  Bell, 
  CheckCircle2, 
  Clock, 
  QrCode,
  ShieldAlert
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/hooks/useAuth';

interface MyRegistration {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED';
  qrToken: string;
  event: { id: string; title: string; startsAt: string; endsAt: string; venue?: { name: string } | null };
  team: { name: string } | null;
  attendance: { status: 'PRESENT' | 'ABSENT'; scannedAt: string | null } | null;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState<MyRegistration[]>([]);
  const [teamsCount, setTeamsCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [regs, teams] = await Promise.all([
          apiFetch<MyRegistration[]>('/api/registrations/mine').catch(() => []),
          apiFetch<any[]>('/api/teams/mine').catch(() => []),
        ]);
        setRegistrations(regs || []);
        setTeamsCount(Array.isArray(teams) ? teams.length : 0);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activeRegistrations = registrations.filter((r) => r.status !== 'CANCELLED');
  const upcomingEvent = activeRegistrations[0];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Welcome Student Banner */}
      <div className="relative rounded-3xl p-8 sm:p-10 glass-card border border-white/10 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-3">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              STUDENT PASS ACTIVE
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome back,{' '}
              <span className="gradient-text">{user?.name || user?.email.split('@')[0] || 'Student'}</span>!
            </h1>
            <p className="text-sm text-slate-400 mt-2 max-w-lg">
              Manage your digital tickets, collaborate with your squads, and check in to campus events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/events"
              className="px-5 py-2.5 rounded-xl gradient-button text-xs font-bold flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Browse Events</span>
            </Link>
            <Link
              href="/student/registrations"
              className="px-5 py-2.5 rounded-xl glass-card text-xs font-bold text-slate-200 hover:text-white hover:border-indigo-500/40 flex items-center gap-2 transition-all"
            >
              <QrCode className="w-4 h-4 text-indigo-400" />
              <span>My QR Passes</span>
            </Link>
          </div>
        </div>

        {/* Quick Stats Ticker */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-white/5">
          <div>
            <div className="text-xs font-medium text-slate-400">Confirmed Passes</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {loading ? '...' : activeRegistrations.filter((r) => r.status === 'CONFIRMED').length}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400">My Active Squads</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 mt-1">
              {loading ? '...' : teamsCount}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-400">Total Check-ins</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">
              {loading ? '...' : registrations.filter((r) => r.attendance?.status === 'PRESENT').length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Section Grid */}
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        
        {/* Next Upcoming Event / Pass preview */}
        <div className="md:col-span-2 glass-card rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-bold text-white">Next Event Pass</h2>
              </div>
              <Link
                href="/student/registrations"
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
              >
                <span>View all passes</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {loading ? (
              <div className="h-40 rounded-2xl glass-card animate-shimmer"></div>
            ) : upcomingEvent ? (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/20">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                      {upcomingEvent.status}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-2">
                      {upcomingEvent.event.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{new Date(upcomingEvent.event.startsAt).toLocaleString()}</span>
                      </div>
                      {upcomingEvent.team && (
                        <div className="flex items-center gap-1.5 text-purple-300">
                          <Users className="w-3.5 h-3.5" />
                          <span>Squad: {upcomingEvent.team.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Link
                    href="/student/registrations"
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-all shrink-0"
                    title="Open QR Code"
                  >
                    <QrCode className="w-7 h-7 text-indigo-300" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-10 text-center rounded-2xl bg-white/5 border border-white/5">
                <Calendar className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-300">No upcoming event registrations</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Explore campus events and claim your FastPass ticket now!
                </p>
                <Link
                  href="/events"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl gradient-button text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Discover Events</span>
                </Link>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-white/5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
            <span>FastPass QR codes auto-refresh & work offline at venue doors.</span>
            <Link href="/student/registrations" className="font-semibold text-slate-300 hover:text-white">
              Open Ticket Wallet &rarr;
            </Link>
          </div>
        </div>

        {/* Quick Hub Navigation Cards */}
        <div className="space-y-4">
          <Link
            href="/teams"
            className="block glass-card glass-card-hover rounded-3xl p-6 border border-white/10 group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition-colors flex items-center justify-between">
              <span>Squad Matchmaking</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-1" />
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Assemble teams for hackathons, gaming tournaments, and sports cups.
            </p>
          </Link>

          <Link
            href="/events"
            className="block glass-card glass-card-hover rounded-3xl p-6 border border-white/10 group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors flex items-center justify-between">
              <span>Campus Directory</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-1" />
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Find live events hosted by official clubs, student councils, and societies.
            </p>
          </Link>

          <Link
            href="/notifications"
            className="block glass-card glass-card-hover rounded-3xl p-6 border border-white/10 group"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors flex items-center justify-between">
              <span>Alerts & Notifications</span>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-transform group-hover:translate-x-1" />
            </h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Stay notified on waitlist updates, squad invitations, and check-ins.
            </p>
          </Link>
        </div>

      </div>
    </main>
  );
}