import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  
} from 'typeorm';
import { UserRole } from './enums/user-role.enum';
import { Booking } from '../bookings/booking.entity'; // 2. IMPORTE A ENTIDADE BOOKING


// O decorator @Entity() informa ao TypeORM que esta classe
// é um "molde" para uma tabela do banco chamada 'users'.
@Entity({ name: 'users' })
export class User {
  // Define a coluna 'id' como uma Chave Primária
  // e gera um 'uuid' automaticamente.
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Define uma coluna simples do tipo 'string' (varchar)
  @Column()
  name: string;

  // Define que esta coluna deve ter um valor único no banco
  @Column({ unique: true })
  email: string;

  // Define a coluna de senha
  // IMPORTANTE: { select: false }
  // Isso impede que a senha seja retornada em CADA consulta
  // ao banco por padrão. É uma grande camada de segurança.
  @Column({ select: false })
  password: string;

  // Define uma coluna do tipo 'enum' (lista de opções)
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.CLIENT, // Se não for especificado, será 'client'
  })
  role: UserRole;

  // Colunas especiais que o TypeORM preenche automaticamente
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Booking, (booking) => booking.user)
  bookings: Booking[];
}