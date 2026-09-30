import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AttendanceService } from './attendance.service.js';
import { ScanAttendanceDto } from './dto/scan-attendance.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Role } from '../generated/prisma/enums.js';

interface AuthedRequest extends Request {
  user: { userId: string; email: string; role: string };
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ORGANIZER, Role.ADMIN)
@Controller('api')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('attendance/scan')
  @HttpCode(HttpStatus.OK)
  scan(@Body() dto: ScanAttendanceDto, @Req() req: AuthedRequest) {
    return this.attendanceService.scan(dto.qrToken, req.user.userId, req.user.role);
  }

  @Get('events/:eventId/attendance')
  list(@Param('eventId') eventId: string, @Req() req: AuthedRequest) {
    return this.attendanceService.listForEvent(eventId, req.user.userId, req.user.role);
  }
}