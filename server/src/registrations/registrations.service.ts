import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegistrationStatus } from '../generated/prisma/enums.js';
import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class RegistrationsService {
    constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async registerIndividual(eventId: string, userId: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.status !== 'APPROVED') {
      throw new BadRequestException('Event is not open for registration');
    }

    if (event.isTeamEvent) {
      throw new BadRequestException('This event requires team registration');
    }

    if (new Date() > event.registrationDeadline) {
      throw new BadRequestException('Registration deadline has passed');
    }

    const existing = await this.prisma.registration.findUnique({
      where: { eventId_userId: { eventId, userId } },
    });
    if (existing) {
      throw new ConflictException('Already registered for this event');
    }

    const confirmedCount = await this.prisma.registration.count({
      where: {
        eventId,
        status: { in: [RegistrationStatus.CONFIRMED, RegistrationStatus.PENDING] },
      },
    });

    const status =
      confirmedCount < event.capacity
        ? RegistrationStatus.CONFIRMED
        : RegistrationStatus.WAITLISTED;

    const registration = await this.prisma.registration.create({
      data: {
        eventId,
        userId,
        status,
        qrToken: randomUUID(),
      },
    });

    await this.notifications.create(
      userId,
      status === 'WAITLISTED'
        ? `You're on the waitlist for "${event.title}"`
        : `You're registered for "${event.title}"`,
      eventId,
    );

    return registration;
  }

  async registerTeam(teamId: string, requesterId: string) {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: { members: true, event: true },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    const isMember = team.members.some((m) => m.userId === requesterId);
    if (!isMember) {
      throw new BadRequestException('Not a member of this team');
    }

    if (team.status !== 'LOCKED') {
      throw new BadRequestException('Team must be locked before registering');
    }

    if (team.event.status !== 'APPROVED') {
      throw new BadRequestException('Event is not open for registration');
    }

    if (new Date() > team.event.registrationDeadline) {
      throw new BadRequestException('Registration deadline has passed');
    }

    const alreadyRegistered = await this.prisma.registration.findFirst({
      where: { teamId },
    });
    if (alreadyRegistered) {
      throw new ConflictException('Team is already registered for this event');
    }

    // No member may already hold a registration for this event
    // (individually or through another team).
    const memberIds = team.members.map((m) => m.userId);
    const conflicting = await this.prisma.registration.findFirst({
      where: { eventId: team.eventId, userId: { in: memberIds } },
    });
    if (conflicting) {
      throw new ConflictException(
        'A team member is already registered for this event',
      );
    }

    // Capacity is counted in teams, not in member rows.
    const registeredTeams = await this.prisma.registration.findMany({
      where: {
        eventId: team.eventId,
        teamId: { not: null },
        status: { in: [RegistrationStatus.CONFIRMED, RegistrationStatus.PENDING] },
      },
      distinct: ['teamId'],
      select: { teamId: true },
    });

    const status =
      registeredTeams.length < team.event.capacity
        ? RegistrationStatus.CONFIRMED
        : RegistrationStatus.WAITLISTED;

    // One registration per member, each with its own QR token.
    // The transaction makes it all-or-nothing.
    const registrations = await this.prisma.$transaction(
      team.members.map((member) =>
        this.prisma.registration.create({
          data: {
            eventId: team.eventId,
            userId: member.userId,
            teamId,
            status,
            qrToken: randomUUID(),
          },
        }),
      ),
    );

    const statusMessage =
      status === 'WAITLISTED'
        ? `is on the waitlist for "${team.event.title}"`
        : `is registered for "${team.event.title}"`;

    await Promise.all(
      team.members.map((member) =>
        this.notifications.create(
          member.userId,
          `Your team "${team.name}" ${statusMessage}`,
          team.eventId,
        ),
      ),
    );

    return registrations;
  }

  async findMine(userId: string) {
    return this.prisma.registration.findMany({
      where: { userId },
      include: { event: true, team: true, attendance: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async cancel(registrationId: string, userId: string) {
    const registration = await this.prisma.registration.findUnique({
      where: { id: registrationId },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.userId !== userId) {
      throw new BadRequestException('Not your registration');
    }

    return this.prisma.registration.update({
      where: { id: registrationId },
      data: { status: RegistrationStatus.CANCELLED },
    });
  }
}