import { PartialType } from '@nestjs/mapped-types';
import { CreateRoomDto } from './create-room.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { RoomStatus } from '../enums/room-status.enum';

// O PartialType(CreateRoomDto) torna todos os campos do
// CreateRoomDto (roomNumber, type, price, description) opcionais.
export class UpdateRoomDto extends PartialType(CreateRoomDto) {
  // O único campo que NÃO está no CreateRoomDto é o 'status'.
  // Um funcionário pode querer mudar o status para 'MAINTENANCE'.
  @IsEnum(RoomStatus)
  @IsOptional()
  status?: RoomStatus;
}