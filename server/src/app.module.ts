import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TasksModule } from './tasks/tasks.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ConfigModule } from '@nestjs/config';
import { EventsModule } from './events/events.module.js';
import { RegistrationsModule } from './registrations/registrations.module.js';
import { TeamsModule } from './teams/teams.module.js';
import { AttendanceModule } from './attendance/attendance.module.js';
import { NotificationsModule } from './notifications/notifications.module.js';
import { CatalogModule } from './catalog/catalog.module.js';

@Module({
  imports: [TasksModule, PrismaModule, AuthModule, UsersModule, ConfigModule.forRoot({isGlobal: true,}), EventsModule, RegistrationsModule, TeamsModule, AttendanceModule, NotificationsModule, CatalogModule,],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
