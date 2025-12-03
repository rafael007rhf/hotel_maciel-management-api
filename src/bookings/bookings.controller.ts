import {
  Controller,
  Post,
  Body,
  UseGuards,
  ValidationPipe,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { GetUser } from '../auth/decorators/get-user.decorator'; // 1. Vamos criar este decorador!
import { User } from '../users/user.entity';
import { UpdateBookingDto } from './dto/update-booking.dto';

@Controller('bookings')
@UseGuards(AuthGuard('jwt')) // 2. Protege todas as rotas (só usuários logados)
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @Get()
  findAll(@GetUser() currentUser: User) {
    return this.bookingsService.findAll(currentUser);
  }
  @Get(':id')
  findOne(@Param('id') id: string, @GetUser() currentUser: User) {
    return this.bookingsService.findOne(id, currentUser);
  }

  @Post()
  create(
    @Body(ValidationPipe) createBookingDto: CreateBookingDto,
    @GetUser() currentUser: User, // 3. Pega o usuário do token
  ) {
    return this.bookingsService.create(createBookingDto, currentUser);
  }
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateBookingDto: UpdateBookingDto,
    @GetUser() currentUser: User,
  ) {
    return this.bookingsService.update(id, updateBookingDto, currentUser);
  }
}