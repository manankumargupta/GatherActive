import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AttendanceService } from './attendance.service.js';
import { AttendanceController } from './attendance.controller.js';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  controllers: [AttendanceController],
  providers: [AttendanceService],
})
export class AttendanceModule {}