import { IsUUID } from 'class-validator';

export class ScanAttendanceDto {
  @IsUUID()
  qrToken!: string;
}