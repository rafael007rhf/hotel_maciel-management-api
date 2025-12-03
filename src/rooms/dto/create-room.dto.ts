import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsPositive,
  MinLength,
} from 'class-validator';
import { RoomType } from '../enums/room-type.enum';

// Note: O RoomStatus não é necessário aqui,
// pois ele terá 'available' como padrão na entidade.

export class CreateRoomDto {
  @IsString()
  @IsNotEmpty()
  roomNumber: string;

  @IsEnum(RoomType)
  @IsNotEmpty()
  type: RoomType;

  @IsNumber()
  @IsPositive({ message: 'O preço deve ser um número positivo' })
  pricePerNight: number;

  @IsString()
  @MinLength(10, { message: 'A descrição deve ter pelo menos 10 caracteres' })
  description: string;
}