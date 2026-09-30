import { IsString, IsNotEmpty, MaxLength, IsUUID } from 'class-validator';

export class CreateTeamDto {
  @IsUUID()
  eventId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;
}