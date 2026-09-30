import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { EventsService } from './events.service.js';
import { EventsController } from './events.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' }), NotificationsModule],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}