import { IsUUID, IsOptional } from 'class-validator';

export class CreateRegistrationDto {
  @IsUUID()
  @IsOptional()
  teamId?: string;
}