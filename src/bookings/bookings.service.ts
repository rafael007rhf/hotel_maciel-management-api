import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
  forwardRef,
  ForbiddenException,
  BadRequestException
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { User } from '../users/user.entity';
import { RoomsService } from '../rooms/rooms.service'; // 1. Importe o RoomsService
import { RoomStatus } from '../rooms/enums/room-status.enum';
import { UserRole } from '../users/enums/user-role.enum';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingStatus } from './enums/booking-status.enum';


@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,

    // 2. Injeta o RoomsService (precisamos do 'forwardRef' por causa da dependência circular)
    @Inject(forwardRef(() => RoomsService))
    private roomsService: RoomsService,
  ) { }

  /**
   * Cria uma nova reserva
   */
  async findAll(currentUser: User): Promise<Booking[]> {
    if (
      currentUser.role === UserRole.ADMIN ||
      currentUser.role === UserRole.MANAGER ||
      currentUser.role === UserRole.RECEPTIONIST
    ) {
      // Funcionário vê tudo
      return this.bookingsRepository.find({
        relations: ['user', 'room'], // Também traz os dados do usuário e do quarto
      });
    } else {
      // Cliente vê apenas o seu
      return this.bookingsRepository.find({
        where: { user: { id: currentUser.id } },
        relations: ['user', 'room'],
      });
    }
  }
  async findOne(id: string, currentUser: User): Promise<Booking> {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user', 'room'],
    });

    if (!booking) {
      throw new NotFoundException(`Reserva com ID "${id}" não encontrada`);
    }

    // [Permissão] É funcionário OU é o dono da reserva?
    if (
      currentUser.role === UserRole.CLIENT &&
      booking.user.id !== currentUser.id
    ) {
      throw new ForbiddenException(
        'Você não tem permissão para ver esta reserva',
      );
    }

    return booking;
  }
  async update(
    id: string,
    updateBookingDto: UpdateBookingDto,
    currentUser: User,
  ): Promise<Booking> {
    // 1. O findOne já faz a busca E a verificação de permissão
    const booking = await this.findOne(id, currentUser);

    // [Lógica de Negócio] Um cliente só pode cancelar.
    if (
      currentUser.role === UserRole.CLIENT &&
      updateBookingDto.status !== BookingStatus.CANCELLED
    ) {
      throw new ForbiddenException(
        'Clientes só podem alterar o status para "cancelled"',
      );
    }

    // [Lógica de Negócio] Funcionários não podem definir como 'cancelled' (devem usar outro fluxo)
    if (
      currentUser.role !== UserRole.ADMIN &&   currentUser.role !== UserRole.MANAGER &&   currentUser.role !== UserRole.RECEPTIONIST &&
      updateBookingDto.status === BookingStatus.CANCELLED
    ) {
      throw new ForbiddenException(
        'Funcionários não podem cancelar reservas por esta rota',
      );
    }

    // 2. Mescla e salva
    Object.assign(booking, updateBookingDto);
    return this.bookingsRepository.save(booking);
  }
  async create(
    createBookingDto: CreateBookingDto,
    currentUser: User,
  ): Promise<Booking> {
    const { roomId, startDate, endDate } = createBookingDto;

    // 1. Validação básica de datas
    const start = new Date(startDate);
    const end = new Date(endDate);
    const now = new Date();

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestException('Datas inválidas.');
    }

    // Zera os segundos/milissegundos para evitar problemas menores
    now.setHours(0, 0, 0, 0); 
    
    if (start < now) {
      throw new BadRequestException('A data de início não pode ser no passado.');
    }
    if (end <= start) {
      throw new BadRequestException('A data de saída deve ser após a data de entrada.');
    }

    // 2. Encontra o quarto (Verifica se existe e se está ativo)
    // Nota: Assumindo que o RoomsService tem o método findOne
    const room = await this.roomsService.findOne(roomId); 

    // Se você tiver um status no Room (ex: MAINTENANCE), verifique aqui:
    // if (room.status !== RoomStatus.AVAILABLE) { ... }

    // 3. VERIFICAÇÃO DE OVERBOOKING (QueryBuilder)
    // Lógica: "Procure uma reserva que..."
    // - Seja para o mesmo quarto
    // - NÃO esteja cancelada
    // - E tenha as datas sobrepostas: (ExistenteInicio < NovoFim) E (ExistenteFim > NovoInicio)
    const conflictingBooking = await this.bookingsRepository
      .createQueryBuilder('booking')
      .where('booking.room.id = :roomId', { roomId })
      .andWhere('booking.status != :cancelledStatus', { cancelledStatus: BookingStatus.CANCELLED })
      .andWhere('booking.startDate < :end', { end: end })
      .andWhere('booking.endDate > :start', { start: start })
      .getOne();
    
    if (conflictingBooking) {
      throw new ConflictException(
        `Este quarto já está reservado entre ${conflictingBooking.startDate.toISOString().split('T')[0]} e ${conflictingBooking.endDate.toISOString().split('T')[0]}`,
      );
    }

    // 4. Calcula o preço
    const timeDiff = Math.abs(end.getTime() - start.getTime());
    const nights = Math.ceil(timeDiff / (1000 * 3600 * 24)); // Arredonda para cima
    const totalPrice = nights * room.pricePerNight;

    // 5. Cria a entidade e Salva
    const newBooking = this.bookingsRepository.create({
      startDate: start,
      endDate: end,
      totalPrice: totalPrice,
      user: currentUser,
      room: room,
      status: BookingStatus.PENDING,
    });

    return this.bookingsRepository.save(newBooking);
  }
}
