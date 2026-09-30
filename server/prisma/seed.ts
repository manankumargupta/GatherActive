import * as bcrypt from 'bcrypt';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { EventStatus, Role } from '../src/generated/prisma/enums.js';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'password123';

function daysFromNow(days: number, hour = 9) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

async function main() {
  if ((await prisma.user.count()) > 0) {
    console.log(
      'Database already has users, skipping seed. Run "npx prisma migrate reset" for a clean start.',
    );
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---------- Structure ----------
  const cse = await prisma.department.create({
    data: { name: 'Computer Science & Engineering' },
  });
  await prisma.department.create({ data: { name: 'Mechanical Engineering' } });

  const codingClub = await prisma.club.create({
    data: { name: 'Coding Club', departmentId: cse.id },
  });
  const sportsCouncil = await prisma.club.create({
    data: { name: 'Sports Council' },
  });

  const auditorium = await prisma.venue.create({
    data: { name: 'Main Auditorium', capacity: 500, location: 'Academic Block A' },
  });
  const seminarHall = await prisma.venue.create({
    data: { name: 'Seminar Hall', capacity: 150, location: 'CSE Block' },
  });
  const sportsGround = await prisma.venue.create({
    data: { name: 'Sports Ground', capacity: 1000, location: 'Campus East' },
  });

  const technical = await prisma.eventCategory.create({ data: { name: 'Technical' } });
  await prisma.eventCategory.create({ data: { name: 'Cultural' } });
  const sports = await prisma.eventCategory.create({ data: { name: 'Sports' } });
  const workshop = await prisma.eventCategory.create({ data: { name: 'Workshop' } });

  // ---------- Users ----------
  await prisma.user.create({
    data: {
      email: 'admin@gatheractive.dev',
      passwordHash,
      name: 'Demo Admin',
      role: Role.ADMIN,
    },
  });

  const organizer1 = await prisma.user.create({
    data: {
      email: 'organizer1@gatheractive.dev',
      passwordHash,
      name: 'Demo Organizer One',
      role: Role.ORGANIZER,
      departmentId: cse.id,
    },
  });
  const organizer2 = await prisma.user.create({
    data: {
      email: 'organizer2@gatheractive.dev',
      passwordHash,
      name: 'Demo Organizer Two',
      role: Role.ORGANIZER,
    },
  });

  for (let n = 1; n <= 6; n++) {
    await prisma.user.create({
      data: {
        email: `student${n}@gatheractive.dev`,
        passwordHash,
        name: `Demo Student ${n}`,
        role: Role.STUDENT,
        departmentId: cse.id,
      },
    });
  }

  // ---------- Events ----------
  // Team event, approved: for team creation, invitations and team registration.
  await prisma.event.create({
    data: {
      title: 'Hack the Campus 2026',
      description: '24-hour team hackathon. Teams of 2 to 4.',
      status: EventStatus.APPROVED,
      organizerId: organizer1.id,
      clubId: codingClub.id,
      departmentId: cse.id,
      venueId: seminarHall.id,
      categoryId: technical.id,
      startsAt: daysFromNow(30),
      endsAt: daysFromNow(31, 18),
      registrationDeadline: daysFromNow(20, 23),
      capacity: 20,
      isTeamEvent: true,
      minTeamSize: 2,
      maxTeamSize: 4,
    },
  });

  // Individual event with a tiny capacity: the 4th student lands on the waitlist.
  await prisma.event.create({
    data: {
      title: 'Intro to Cloud Workshop',
      description: 'Hands-on workshop. Limited seats.',
      status: EventStatus.APPROVED,
      organizerId: organizer2.id,
      venueId: auditorium.id,
      categoryId: workshop.id,
      startsAt: daysFromNow(14, 10),
      endsAt: daysFromNow(14, 16),
      registrationDeadline: daysFromNow(10, 23),
      capacity: 3,
    },
  });

  // Pending event: for the admin approval queue.
  await prisma.event.create({
    data: {
      title: 'Inter-Department Cricket Cup',
      description: 'Knockout tournament. Awaiting admin approval.',
      status: EventStatus.PENDING_APPROVAL,
      organizerId: organizer2.id,
      clubId: sportsCouncil.id,
      venueId: sportsGround.id,
      categoryId: sports.id,
      startsAt: daysFromNow(45),
      endsAt: daysFromNow(47, 18),
      registrationDeadline: daysFromNow(35, 23),
      capacity: 8,
      isTeamEvent: true,
      minTeamSize: 2,
      maxTeamSize: 11,
    },
  });

  console.log('Seed complete. All demo accounts use the password: ' + DEMO_PASSWORD);
  console.log('  admin@gatheractive.dev       (ADMIN)');
  console.log('  organizer1@gatheractive.dev  (ORGANIZER)');
  console.log('  organizer2@gatheractive.dev  (ORGANIZER)');
  console.log('  student1..6@gatheractive.dev (STUDENT)');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());