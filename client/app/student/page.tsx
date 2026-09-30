import Link from 'next/link';

export default function StudentDashboard() {
  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold">Student Dashboard</h1>
      <p className="mt-2 text-gray-600">
        Browse events, manage registrations, and view certificates.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/events" className="rounded bg-black px-4 py-2 text-white">
          Browse Events
        </Link>
        <Link href="/student/registrations" className="rounded border px-4 py-2">
          My Registrations
        </Link>
        <Link href="/teams" className="rounded border px-4 py-2">
          My Teams
        </Link>
      </div>
    </main>
  );
}