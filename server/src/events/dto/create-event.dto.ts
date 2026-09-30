import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsDateString,
  IsInt,
  Min,
  IsBoolean,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CreateEventDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsDateString()
  startsAt!: string;

  @IsDateString()
  endsAt!: string;

  @IsDateString()
  registrationDeadline!: string;

  @IsInt()
  @Min(1)
  capacity!: number;

  @IsBoolean()
  @IsOptional()
  isTeamEvent?: boolean;

  @IsInt()
  @Min(1)
  @IsOptional()
  minTeamSize?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  maxTeamSize?: number;

  @IsUUID()
  @IsOptional()
  departmentId?: string;

  @IsUUID()
  @IsOptional()
  clubId?: string;

  @IsUUID()
  @IsOptional()
  venueId?: string;

  @IsUUID()
  @IsOptional()
  categoryId?: string;
}