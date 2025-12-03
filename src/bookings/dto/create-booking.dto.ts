import { IsNotEmpty, IsUUID, IsDateString } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  @IsNotEmpty()
  roomId: string;

  @IsDateString() // <-- Certifique-se que esta linha existe
  @IsNotEmpty()
  startDate: string; // <-- E esta linha

  @IsDateString() // <-- E esta
  @IsNotEmpty()
  endDate: string; // <-- E esta
}