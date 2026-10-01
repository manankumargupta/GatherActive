# GatherActive

A centralized, full-stack platform for college event discovery, registration, and management — built as a final-year BE(CSE) project.

Instead of events being scattered across WhatsApp groups, Instagram posts, and Google Forms, GatherActive gives every student, club, and administrator a single system to discover events, register (individually or as a team), check in via QR code, and stay updated through in-app notifications.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Backend:** NestJS, TypeScript
- **Database:** PostgreSQL, via Prisma ORM
- **Auth:** JWT stored in httpOnly cookies, with role-based access control (RBAC)
- **Containerization:** Docker (PostgreSQL runs in a container)

## Roles

The platform has three roles, each with its own dashboard and permissions:

- **Student** — browse and search events, register individually or as part of a team, view QR codes, receive notifications
- **Organizer** — create events, manage their own event's attendance, scan QR codes at check-in
- **Admin** — approve or reject submitted events

New registrations always default to Student. Organizer and Admin accounts are provisioned separately (not self-assignable), so a user cannot grant themselves elevated permissions.

## Features implemented

### Phase 1 — Foundation
- Registration, login, logout with JWT (httpOnly cookies, not localStorage)
- Role-based route protection on both the API (guards) and the frontend (middleware)
- Role-specific dashboards

### Phase 2 — Events
- Organizers create events (start in `PENDING_APPROVAL`)
- Admins approve or reject pending events
- Public event browsing with search

### Phase 3 — Registration
- Individual registration with automatic capacity handling — once an event's capacity is full, new registrations are `WAITLISTED` instead of rejected
- Team registration: create a team, **invite** members by email (they must accept), lock the team once it meets the minimum size, then register as a group
- Each team member receives their own individual registration and QR code, so attendance and certificates can be tracked per person even for team events

### Phase 4 — Event Operations
- **QR-based attendance:** every confirmed registration gets a unique QR token. Organizers scan (or paste) the code to mark attendance, with checks that they own the event, the registration is actually confirmed, and it hasn't already been scanned
- **In-app notifications:** users are notified when their event is approved/rejected, their registration is confirmed/waitlisted, or they receive a team invitation — with a live unread-count badge in the header

## Architecture notes

- **Two-layer authorization:** `RolesGuard` checks *what kind* of user can hit an endpoint (e.g. only Organizers can create events); a separate ownership check in the service layer confirms *this specific user* owns *this specific resource* (e.g. an Organizer can only scan attendance for their own events, not someone else's)
- **Validation at three layers:** client-side (Zod, for instant UX feedback), server-side (`class-validator` DTOs, the real security boundary), and database constraints (e.g. `@@unique([eventId, userId])` as a final backstop against race conditions)
- **Notifications are called through a single service method**, not scattered across the codebase — this keeps the *business logic* (when to notify, what to say) decoupled from *how* the notification is triggered, which is what would make it straightforward to move the transport to a message broker (e.g. Kafka) later without touching the logic itself

## Known limitations / not yet implemented

Being upfront about what's not finished:

- **Apache Kafka** is planned as the event-driven transport layer for notifications but is not yet wired in — notifications currently work via direct in-process service calls
- No rate limiting on auth or scan endpoints
- No time-window enforcement on QR attendance scanning (an event can technically be scanned before it starts)
- Cancelling one team member's registration does not cascade to the rest of the team
- No admin UI yet for managing departments, clubs, venues, or categories (currently seeded directly into the database)
- The event creation form does not yet expose venue/category selection in the UI, though the backend and schema support it
- No automated test suite — all verification during development was done manually (PowerShell scripts + browser testing)

Planned next (per the project synopsis): attendance analytics, feedback collection, certificate generation with public verification, and the Kafka integration.

## Local development setup

### Prerequisites
- Node.js
- Docker Desktop

### 1. Start the database
```bash
docker start gatheractive-db
```
(First time only: see `docker run` setup in `/server` notes, or ask for the container creation command.)

### 2. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Environment variables
Create `server/.env` with `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES_IN`.
Create `client/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:3001`.

### 4. Run migrations and seed demo data
```bash
cd server
npx prisma migrate dev
npm run seed
```
This creates demo accounts for every role (see seed output for credentials).

### 5. Run the app
From the project root:
```bash
npm run dev
```
This starts both the NestJS API (port 3001) and the Next.js frontend (port 3000) together.

## Project structure

```
GatherActive/
├── server/          # NestJS backend
│   ├── src/
│   │   ├── auth/          # JWT auth, guards, roles
│   │   ├── users/
│   │   ├── events/
│   │   ├── registrations/
│   │   ├── teams/         # team creation, invitations, locking
│   │   ├── attendance/    # QR scan + check-in
│   │   ├── notifications/
│   │   └── prisma/
│   └── prisma/
│       ├── schema.prisma
│       └── seed.ts
└── client/          # Next.js frontend
    └── app/
        ├── student/
        ├── organizer/
        ├── admin/
        ├── events/
        ├── teams/
        └── notifications/
```

## Team

- Manan (Team Leader)
- Ayush Upadhyay
- Daksh Jain

Department of Computer Science and Engineering, Chitkara University, Himachal Pradesh