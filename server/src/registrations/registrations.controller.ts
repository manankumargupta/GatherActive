import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { RegistrationsService } from './registrations.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthedRequest extends Request {
  user: { userId: string; email: string; role: string };
}

@UseGuards(JwtAuthGuard)
@Controller('api')
export class RegistrationsController {
  constructor(private readonly registrationsService: RegistrationsService) {}

  @Post('events/:eventId/registrations')
  register(@Param('eventId') eventId: string, @Req() req: AuthedRequest) {
    return this.registrationsService.registerIndividual(eventId, req.user.userId);
  }

  @Post('teams/:teamId/register')
  registerTeam(@Param('teamId') teamId: string, @Req() req: AuthedRequest) {
    return this.registrationsService.registerTeam(teamId, req.user.userId);
  }

  @Get('registrations/mine')
  findMine(@Req() req: AuthedRequest) {
    return this.registrationsService.findMine(req.user.userId);
  }

  @Delete('registrations/:id')
  cancel(@Param('id') id: string, @Req() req: AuthedRequest) {
    return this.registrationsService.cancel(id, req.user.userId);
  }
}