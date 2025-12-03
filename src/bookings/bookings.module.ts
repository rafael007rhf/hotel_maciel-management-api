import { Module, forwardRef } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Booking } from './booking.entity';
import { RoomsModule } from '../rooms/rooms.module'; // 1. Importe o RoomsModule
import { AuthModule } from '../auth/auth.module'; // 2. Importe o AuthModule

@Module({
  imports: [
    TypeOrmModule.forFeature([Booking]),
    
    // 3. Importe os dois módulos
    forwardRef(() => RoomsModule),
    forwardRef(() => AuthModule),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
})
export class BookingsModule {}