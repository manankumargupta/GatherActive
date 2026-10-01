import Link from 'next/link';

export default function StudentDashboard() {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-gray-500">
        Browse events, manage registrations, and view certificates.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/events"
          className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <div className="text-2xl">🎉</div>
          <h2 className="mt-3 font-semibold">Browse Events</h2>
          <p className="mt-1 text-sm text-gray-500">Discover what's happening on campus</p>
        </Link>

        <Link
          href="/student/registrations"
          className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <div className="text-2xl">🎟️</div>
          <h2 className="mt-3 font-semibold">My Registrations</h2>
          <p className="mt-1 text-sm text-gray-500">View your QR codes and status</p>
        </Link>

        <Link
          href="/teams"
          className="rounded-xl border bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <div className="text-2xl">👥</div>
          <h2 className="mt-3 font-semibold">My Teams</h2>
          <p className="mt-1 text-sm text-gray-500">Manage invitations and teammates</p>
        </Link>
      </div>
    </main>
  );
}