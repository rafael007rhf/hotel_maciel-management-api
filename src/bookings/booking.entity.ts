import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm'; // <-- OS IMPORTS QUE FALTAVAM (Erros 2-9)
import { User } from '../users/user.entity';
import { Room } from '../rooms/room.entity';
import { BookingStatus } from './enums/booking-status.enum'; // <-- O IMPORT QUE FALTAVA (Erro 1)

@Entity({ name: 'bookings' })
export class Booking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Relação: Muitos "Bookings" para um "User"
  @ManyToOne(() => User, (user) => user.bookings)
  @JoinColumn({ name: 'userId' }) // 2. ADICIONE ISTO
 
  user: User;

  // Relação: Muitos "Bookings" para um "Room"
  @ManyToOne(() => Room, (room) => room.bookings)
  @JoinColumn({ name: 'roomId' }) // 3. ADICIONE ISTO
  room: Room;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp' })
  endDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.PENDING,
  })
  status: BookingStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}