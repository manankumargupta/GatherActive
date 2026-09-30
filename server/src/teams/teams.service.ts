import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { InvitationStatus, TeamStatus } from '../generated/prisma/enums.js';
import { NotificationsService } from '../notifications/notifications.service.js';

const userSummary = { select: { id: true, name: true, email: true } };

@Injectable()
export class TeamsService {
    constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async create(eventId: string, name: string, creatorId: string) {
    const event = await this.prisma.event.findUnique({ where: { id: eventId } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }
    if (!event.isTeamEvent) {
      throw new BadRequestException('This event does not support team registration');
    }
    if (event.status !== 'APPROVED') {
      throw new BadRequestException('Event is not open for registration');
    }

    const nameTaken = await this.prisma.team.findUnique({
      where: { eventId_name: { eventId, name } },
    });
    if (nameTaken) {
      throw new ConflictException('A team with that name already exists for this event');
    }

    return this.prisma.team.create({
      data: {
        eventId,
        name,
        status: TeamStatus.FORMING,
        members: { create: { userId: creatorId } },
      },
      include: { members: { include: { user: userSummary } } },
    });
  }

  async findMine(userId: string) {
    return this.prisma.team.findMany({
      where: { members: { some: { userId } } },
      include: {
        event: {
          select: { id: true, title: true, minTeamSize: true, maxTeamSize: true },
        },
        members: { include: { user: userSummary } },
        registrations: { select: { id: true, status: true, userId: true } },
        invitations: {
          where: { status: InvitationStatus.PENDING },
          include: { invitedUser: userSummary },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        members: { include: { user: userSummary } },
        event: true,
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    return team;
  }

  async findOneForMember(id: string, userId: string) {
    const team = await this.findOne(id);
    await this.assertIsMember(id, userId);
    return team;
  }

  private async assertIsMember(teamId: string, userId: string) {
    const membership = await this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    if (!membership) {
      throw new ForbiddenException('You are not a member of this team');
    }
  }

  // ---------- Invitations ----------

  async invite(teamId: string, email: string, requesterId: string) {
    const team = await this.findOne(teamId);

    if (team.status !== 'FORMING') {
      throw new BadRequestException('Team is locked and cannot be modified');
    }

    await this.assertIsMember(teamId, requesterId);

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new NotFoundException('No user found with that email');
    }

    if (team.members.some((m) => m.userId === user.id)) {
      throw new ConflictException('User is already on this team');
    }

    if (team.event.maxTeamSize && team.members.length >= team.event.maxTeamSize) {
      throw new BadRequestException('Team has reached its maximum size');
    }

    const existing = await this.prisma.teamInvitation.findUnique({
      where: { teamId_invitedUserId: { teamId, invitedUserId: user.id } },
    });

    if (existing?.status === InvitationStatus.PENDING) {
      throw new ConflictException('This user already has a pending invitation');
    }

    if (existing) {
      // Previously declined (or accepted and later removed): re-open it.
      return this.prisma.teamInvitation.update({
        where: { id: existing.id },
        data: {
          status: InvitationStatus.PENDING,
          invitedById: requesterId,
          respondedAt: null,
        },
      });
    }

    const invitation = await this.prisma.teamInvitation.create({
      data: { teamId, invitedUserId: user.id, invitedById: requesterId },
    });

    await this.notifications.create(
      user.id,
      `You've been invited to join "${team.name}" for ${team.event.title}`,
      team.eventId,
    );

    return invitation;
  }

  async findMyInvitations(userId: string) {
    return this.prisma.teamInvitation.findMany({
      where: { invitedUserId: userId, status: InvitationStatus.PENDING },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            event: { select: { id: true, title: true } },
          },
        },
        invitedBy: userSummary,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async loadOwnPendingInvitation(invitationId: string, userId: string) {
    const invitation = await this.prisma.teamInvitation.findUnique({
      where: { id: invitationId },
      include: { team: { include: { members: true, event: true } } },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }
    if (invitation.invitedUserId !== userId) {
      throw new ForbiddenException('This invitation is not for you');
    }
    if (invitation.status !== InvitationStatus.PENDING) {
      throw new BadRequestException('This invitation has already been answered');
    }

    return invitation;
  }

  async acceptInvitation(invitationId: string, userId: string) {
    const invitation = await this.loadOwnPendingInvitation(invitationId, userId);
    const { team } = invitation;

    if (team.status !== 'FORMING') {
      throw new BadRequestException('This team is no longer accepting members');
    }

    if (team.event.maxTeamSize && team.members.length >= team.event.maxTeamSize) {
      throw new BadRequestException('Team has reached its maximum size');
    }

    const alreadyRegistered = await this.prisma.registration.findFirst({
      where: { eventId: team.eventId, userId },
    });
    if (alreadyRegistered) {
      throw new ConflictException('You are already registered for this event');
    }

    const otherTeam = await this.prisma.teamMember.findFirst({
      where: { userId, team: { eventId: team.eventId } },
    });
    if (otherTeam) {
      throw new ConflictException('You are already on a team for this event');
    }

    const [, accepted] = await this.prisma.$transaction([
      this.prisma.teamMember.create({ data: { teamId: team.id, userId } }),
      this.prisma.teamInvitation.update({
        where: { id: invitationId },
        data: { status: InvitationStatus.ACCEPTED, respondedAt: new Date() },
      }),
    ]);

    return accepted;
  }

  async declineInvitation(invitationId: string, userId: string) {
    await this.loadOwnPendingInvitation(invitationId, userId);

    return this.prisma.teamInvitation.update({
      where: { id: invitationId },
      data: { status: InvitationStatus.DECLINED, respondedAt: new Date() },
    });
  }

  // ---------- Membership ----------

  async removeMember(teamId: string, memberUserId: string, requesterId: string) {
    const team = await this.findOne(teamId);

    if (team.status !== 'FORMING') {
      throw new BadRequestException('Team is locked and cannot be modified');
    }

    await this.assertIsMember(teamId, requesterId);

    return this.prisma.teamMember.delete({
      where: { teamId_userId: { teamId, userId: memberUserId } },
    });
  }

  async lock(teamId: string, requesterId: string) {
    const team = await this.findOne(teamId);

    await this.assertIsMember(teamId, requesterId);

    if (team.event.minTeamSize && team.members.length < team.event.minTeamSize) {
      throw new BadRequestException(
        `Team needs at least ${team.event.minTeamSize} members to lock`,
      );
    }

    return this.prisma.team.update({
      where: { id: teamId },
      data: { status: TeamStatus.LOCKED },
    });
  }
}