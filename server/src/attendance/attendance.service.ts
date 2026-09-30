import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AttendanceStatus, RegistrationStatus } from '../generated/prisma/enums.js';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  async scan(qrToken: string, requesterId: string, requesterRole: string) {
    const registration = await this.prisma.registration.findUnique({
      where: { qrToken },
      include: {
        user: { select: { id: true, name: true, email: true } },
        event: { select: { id: true, title: true, organizerId: true } },
        team: { select: { name: true } },
        attendance: true,
      },
    });

    if (!registration) {
      throw new NotFoundException('Invalid QR code');
    }

    if (requesterRole !== 'ADMIN' && registration.event.organizerId !== requesterId) {
      throw new ForbiddenException('You do not organize this event');
    }

    if (registration.status !== RegistrationStatus.CONFIRMED) {
      throw new BadRequestException(
        `This registration is ${registration.status.toLowerCase()}, not confirmed`,
      );
    }

    if (registration.attendance?.status === AttendanceStatus.PRESENT) {
      throw new ConflictException(
        `${registration.user.name} already checked in at ${registration.attendance.scannedAt?.toISOString()}`,
      );
    }

    const scannedAt = new Date();
    await this.prisma.attendance.upsert({
      where: { registrationId: registration.id },
      create: {
        registrationId: registration.id,
        status: AttendanceStatus.PRESENT,
        scannedAt,
      },
      update: { status: AttendanceStatus.PRESENT, scannedAt },
    });

    return {
      user: registration.user,
      event: { id: registration.event.id, title: registration.event.title },
      teamName: registration.team?.name ?? null,
      scannedAt,
    };
  }

  async listForEvent(eventId: string, requesterId: string, requesterRole: string) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: { id: true, title: true, organizerId: true },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (requesterRole !== 'ADMIN' && event.organizerId !== requesterId) {
      throw new ForbiddenException('You do not organize this event');
    }

    const registrations = await this.prisma.registration.findMany({
      where: { eventId, status: RegistrationStatus.CONFIRMED },
      include: {
        user: { select: { id: true, name: true, email: true } },
        team: { select: { name: true } },
        attendance: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const rows = registrations.map((r) => ({
      registrationId: r.id,
      user: r.user,
      teamName: r.team?.name ?? null,
      present: r.attendance?.status === AttendanceStatus.PRESENT,
      scannedAt: r.attendance?.scannedAt ?? null,
    }));

    return {
      event: { id: event.id, title: event.title },
      total: rows.length,
      present: rows.filter((r) => r.present).length,
      rows,
    };
  }
}