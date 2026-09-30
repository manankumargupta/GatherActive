import { IsString, IsOptional, IsEnum } from 'class-validator';
import { EventStatus } from '../../generated/prisma/enums.js';

export class QueryEventsDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsEnum(EventStatus)
  @IsOptional()
  status?: EventStatus;

  @IsString()
  @IsOptional()
  categoryId?: string;
}