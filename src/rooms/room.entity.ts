import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Booking } from '../bookings/booking.entity'; // 1. IMPORTE A ENTIDADE BOOKING
import { RoomType } from './enums/room-type.enum';
import { RoomStatus } from './enums/room-status.enum';

@Entity({ name: 'rooms' })
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  roomNumber: string; // Ex: "101", "205A"

  @Column({
    type: 'enum',
    enum: RoomType,
    default: RoomType.SINGLE,
  })
  type: RoomType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  pricePerNight: number; // Preço por noite

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: RoomStatus,
    default: RoomStatus.AVAILABLE,
  })
  status: RoomStatus;
  

  // (Relação com Reservas - Adicionaremos depois)
  // @OneToMany(() => Booking, (booking) => booking.room)
  // bookings: Booking[];
  @OneToMany(() => Booking, (booking) => booking.room)
  bookings: Booking[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}