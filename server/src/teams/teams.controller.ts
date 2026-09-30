import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { TeamsService } from './teams.service.js';
import { CreateTeamDto } from './dto/create-team.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthedRequest extends Request {
  user: { userId: string; email: string; role: string };
}

@UseGuards(JwtAuthGuard)
@Controller('api/teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  create(@Body() dto: CreateTeamDto, @Req() req: AuthedRequest) {
    return this.teamsService.create(dto.eventId, dto.name, req.user.userId);
  }

  // Must stay above ':id', or "mine" would be treated as a team ID.
  @Get('mine')
  findMine(@Req() req: AuthedRequest) {
    return this.teamsService.findMine(req.user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.teamsService.findOneForMember(id, req.user.userId);
  }

  // Reuses AddMemberDto, which just validates { email }.
  @Post(':id/invitations')
  invite(
    @Param('id') id: string,
    @Body() dto: AddMemberDto,
    @Req() req: AuthedRequest,
  ) {
    return this.teamsService.invite(id, dto.email, req.user.userId);
  }

  @Delete(':id/members/:userId')
  removeMember(
    @Param('id') id: string,
    @Param('userId') userId: string,
    @Req() req: AuthedRequest,
  ) {
    return this.teamsService.removeMember(id, userId, req.user.userId);
  }

  @Patch(':id/lock')
  lock(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.teamsService.lock(id, req.user.userId);
  }
}