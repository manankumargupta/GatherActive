'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  ArrowRight, 
  Flame, 
  Users, 
  Ticket, 
  Calendar, 
  MapPin, 
  Zap, 
  ShieldCheck, 
  Clock, 
  Compass,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/lib/hooks/useAuth';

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

// Curated campus highlights for immediate aesthetic showcase if DB is empty
const fallbackHighlights: PublicEvent[] = [
  {
    id: 'demo-1',
    title: 'HackCampus 2026: 36h AI & Web3 Sprint',
    description: 'The flagship inter-college hackathon with ₹2.5L prize pool, sponsor booths, midnight pizza, and mentorship from top engineers.',
    startsAt: new Date(Date.now() + 86400000 * 3).toISOString(),
    endsAt: new Date(Date.now() + 86400000 * 4.5).toISOString(),
    capacity: 250,
    isTeamEvent: true,
    minTeamSize: 2,
    maxTeamSize: 4,
    venue: { name: 'Main Auditorium & Innovation Lab' },
    category: { name: 'Hackathon' },
    organizer: { name: 'Tech & Coding Club' }
  },
  {
    id: 'demo-2',
    title: 'PulseFest: Annual Cultural & Indie Night',
    description: 'Battle of the bands, standup comedy lineup, neon dance floor, and college culinary fair across the campus quad.',
    startsAt: new Date(Date.now() + 86400000 * 7).toISOString(),
    endsAt: new Date(Date.now() + 86400000 * 7.5).toISOString(),
    capacity: 800,
    isTeamEvent: false,
    minTeamSize: null,
    maxTeamSize: null,
    venue: { name: 'Open Air Amphitheatre' },
    category: { name: 'Cultural Fest' },
    organizer: { name: 'Student Council' }
  },
  {
    id: 'demo-3',
    title: 'Campus Battlegrounds: Valorant & FIFA Arena',
    description: 'LAN tournament hosted at the college gaming arena. High-refresh monitors, live caster stream, and squad glory.',
    startsAt: new Date(Date.now() + 86400000 * 10).toISOString(),
    endsAt: new Date(Date.now() + 86400000 * 11).toISOString(),
    capacity: 64,
    isTeamEvent: true,
    minTeamSize: 5,
    maxTeamSize: 5,
    venue: { name: 'Student Union Esports Hub' },
    category: { name: 'Esports' },
    organizer: { name: 'Gaming Society' }
  }
];

const categoryPills = [
  { label: '🔥 All Events', key: 'ALL' },
  { label: '💻 Hackathons', key: 'Hackathon' },
  { label: '🎭 Cultural & Fests', key: 'Cultural Fest' },
  { label: '🎮 Esports & Gaming', key: 'Esports' },
  { label: '⚡ Workshops', key: 'Workshop' },
];

export default function HomePage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await apiFetch<PublicEvent[]>('/api/events');
        setEvents(data && data.length > 0 ? data : fallbackHighlights);
      } catch {
        // Fallback to sample data for visual excellence
        setEvents(fallbackHighlights);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const filteredEvents = events.filter((e) => {
    if (selectedCategory === 'ALL') return true;
    return e.category?.name?.toLowerCase().includes(selectedCategory.toLowerCase()) ||
           e.title.toLowerCase().includes(selectedCategory.toLowerCase());
  });

  return (
    <main className="relative pb-24">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto">
          {/* Animated Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-6 animate-float">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>CAMPUS EVENT PLATFORM · THE NEW STANDARD</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.1] mb-6">
            Find Your Squad.{' '}
            <span className="gradient-text block mt-1">Claim Your Spot.</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto mb-8">
            The next-generation campus hub for college students. Discover trending hackathons,
            festivals, and club events with instant QR FastPass tickets and squad matchmaking.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/events"
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl font-bold text-sm gradient-button flex items-center justify-center gap-2 group"
            >
              <span>Explore All Events</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>

            {user ? (
              <Link
                href={user.role === 'STUDENT' ? '/student/registrations' : `/${user.role.toLowerCase()}`}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm gradient-button-secondary flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4 text-indigo-400" />
                <span>My FastPass Tickets</span>
              </Link>
            ) : (
              <Link
                href="/register"
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl font-bold text-sm gradient-button-secondary flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4 text-purple-400" />
                <span>Create Student Account</span>
              </Link>
            )}
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 max-w-5xl mx-auto">
          <div className="glass-card p-5 rounded-2xl border border-white/10 text-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-3">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-white">0-Second</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">QR FastPass Check-In</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 text-center">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto mb-3">
              <Users className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-white">Squad Sync</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Team Invites & Lock</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 text-center">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-white">Auto-Waitlist</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Instant Promotion Alerts</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-white/10 text-center">
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center mx-auto mb-3">
              <Flame className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-white">100% Real</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Verified College Clubs</div>
          </div>
        </div>
      </section>

      {/* Featured / Live Events Section */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Flame className="w-4 h-4 text-pink-500 animate-pulse" />
              <span>Trending Campus Buzz</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Featured Events & Hackathons
            </h2>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categoryPills.map((pill) => (
              <button
                key={pill.key}
                onClick={() => setSelectedCategory(pill.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === pill.key
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-slate-200 hover:bg-white/10 border border-white/5'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-2xl glass-card animate-shimmer"></div>
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl">
            <Compass className="w-12 h-12 text-slate-500 mx-auto mb-3 opacity-60" />
            <p className="text-lg font-medium text-slate-300">No events found in this category</p>
            <p className="text-sm text-slate-500 mt-1">Check back later or choose another filter tag</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="glass-card glass-card-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden group"
              >
                {/* Top Glowing Edge */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-60 group-hover:opacity-100 transition-opacity"></div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-cyan">
                      {event.category?.name || 'Campus Event'}
                    </span>
                    {event.isTeamEvent ? (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-squad flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Squad ({event.minTeamSize ?? 2}-{event.maxTeamSize ?? 4})
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full badge-live">
                        Individual
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1 mb-2">
                    {event.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                    {event.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/5 space-y-2.5 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>
                      {new Date(event.startsAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {event.venue && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span className="truncate">{event.venue.name}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3">
                    <span className="text-[11px] text-slate-400 font-medium">
                      By <span className="text-slate-300">{event.organizer.name}</span>
                    </span>
                    <Link
                      href="/events"
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300 group/btn"
                    >
                      <span>Join Now</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* View All Events Button */}
        <div className="text-center mt-12">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl glass-card text-xs sm:text-sm font-bold text-slate-200 hover:text-white hover:border-indigo-500/50 transition-all"
          >
            <span>Browse Full Campus Calendar</span>
            <ArrowRight className="w-4 h-4 text-indigo-400" />
          </Link>
        </div>
      </section>

      {/* How it Works / 3-Step Campus Experience */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mt-24">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-indigo-400 text-xs font-bold uppercase tracking-wider">Fast & Frictionless</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-1">How GatherActive Works</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="glass-card rounded-3xl p-8 border border-white/10 relative">
            <div className="text-5xl font-black text-indigo-500/20 absolute top-4 right-6 select-none">01</div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-6">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Discover & RSVP</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Explore events filtered by college clubs, departments, hackathons, and cultural fests. Reserve your spot in one click.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-white/10 relative">
            <div className="text-5xl font-black text-purple-500/20 absolute top-4 right-6 select-none">02</div>
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-6">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Assemble & Lock Squads</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Form your hackathon squad or sports team. Send instant invites to college mates and lock the roster to register together.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 border border-white/10 relative">
            <div className="text-5xl font-black text-pink-500/20 absolute top-4 right-6 select-none">03</div>
            <div className="w-12 h-12 rounded-2xl bg-pink-500/20 text-pink-400 flex items-center justify-center mb-6">
              <Ticket className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Scan & Attend</h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Flash your dynamic holographic QR code at the venue door. Event leads scan in less than a second — no physical paper needed.
            </p>
          </div>
        </div>
      </section>

      {/* Campus Bottom Banner */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mt-24">
        <div className="rounded-3xl p-8 sm:p-12 relative overflow-hidden bg-gradient-to-r from-indigo-900/60 via-purple-900/60 to-pink-900/60 border border-white/15 backdrop-blur-2xl">
          <div className="relative z-10 max-w-2xl">
            <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider mb-4 inline-block">
              Host Your Own Event
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4">
              Are you a Club Lead or Student Organizer?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              Launch your event, accept registrations, control attendance with live QR scanner stations, and manage capacity smoothly.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/organizer"
                className="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs sm:text-sm hover:bg-slate-100 transition-colors shadow-lg"
              >
                Organizer HQ
              </Link>
              <Link
                href="/admin"
                className="px-6 py-3 rounded-xl bg-black/40 text-white border border-white/20 font-bold text-xs sm:text-sm hover:bg-black/60 transition-colors"
              >
                Admin Review Room
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}