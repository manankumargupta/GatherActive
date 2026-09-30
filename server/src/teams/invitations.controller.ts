import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { TeamsService } from './teams.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthedRequest extends Request {
  user: { userId: string; email: string; role: string };
}

@UseGuards(JwtAuthGuard)
@Controller('api/invitations')
export class InvitationsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.teamsService.findMyInvitations(req.user.userId);
  }

  @Post(':id/accept')
  accept(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.teamsService.acceptInvitation(id, req.user.userId);
  }

  @Post(':id/decline')
  decline(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.teamsService.declineInvitation(id, req.user.userId);
  }
}