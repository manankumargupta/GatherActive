import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TeamsService } from './teams.service.js';
import { TeamsController } from './teams.controller.js';
import { InvitationsController } from './invitations.controller.js';
import { NotificationsModule } from '../notifications/notifications.module.js';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' }), NotificationsModule],
  controllers: [TeamsController, InvitationsController],
  providers: [TeamsService],
})
export class TeamsModule {}