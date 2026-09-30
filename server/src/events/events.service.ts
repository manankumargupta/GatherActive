import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { QueryEventsDto } from './dto/query-events.dto.js';
import { EventStatus } from '../generated/prisma/enums.js';
import { NotificationsService } from '../notifications/notifications.service.js';

@Injectable()
export class EventsService {
    constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(organizerId: string, dto: CreateEventDto) {
    return this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt),
        registrationDeadline: new Date(dto.registrationDeadline),
        capacity: dto.capacity,
        isTeamEvent: dto.isTeamEvent ?? false,
        minTeamSize: dto.minTeamSize,
        maxTeamSize: dto.maxTeamSize,
        departmentId: dto.departmentId,
        clubId: dto.clubId,
        venueId: dto.venueId,
        categoryId: dto.categoryId,
        organizerId,
        status: EventStatus.PENDING_APPROVAL,
      },
    });
  }

  async findApproved(query: QueryEventsDto) {
    return this.prisma.event.findMany({
      where: {
        status: EventStatus.APPROVED,
        ...(query.search && {
          title: { contains: query.search, mode: 'insensitive' },
        }),
        ...(query.categoryId && { categoryId: query.categoryId }),
      },
      orderBy: { startsAt: 'asc' },
      include: { venue: true, category: true, organizer: { select: { name: true } } },
    });
  }

  async findPendingApproval() {
    return this.prisma.event.findMany({
      where: { status: EventStatus.PENDING_APPROVAL },
      orderBy: { createdAt: 'asc' },
      include: { organizer: { select: { name: true, email: true } } },
    });
  }

  async findMine(organizerId: string) {
    return this.prisma.event.findMany({
      where: { organizerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: { venue: true, category: true, organizer: { select: { name: true } } },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async updateStatus(id: string, status: EventStatus) {
    const event = await this.findOne(id);

    const updated = await this.prisma.event.update({
      where: { id },
      data: { status },
    });

    if (status === EventStatus.APPROVED || status === EventStatus.REJECTED) {
      await this.notifications.create(
        event.organizerId,
        `Your event "${event.title}" was ${status.toLowerCase()}`,
      );
    }

    return updated;
  }

  async remove(id: string, requesterId: string, requesterRole: string) {
    const event = await this.findOne(id);

    if (requesterRole !== 'ADMIN' && event.organizerId !== requesterId) {
      throw new ForbiddenException('You do not own this event');
    }

    return this.prisma.event.delete({ where: { id } });
  }
}