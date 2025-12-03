import { Injectable, NotFoundException, ConflictException, } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; // 1. Importe
import { Repository } from 'typeorm'; // 2. Importe
import { Room } from './room.entity'; // 3. Importe
import { RoomStatus } from './enums/room-status.enum'; // 4. Importe
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';

@Injectable()
export class RoomsService {
  // 5. INJETE O REPOSITÓRIO (o Nest CLI não faz isso)
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
  ) {}
    async findAll(): Promise<Room[]> {
    return this.roomsRepository.find();
  }
  /**
   * (Para o Erro 2)
   * Encontra um quarto específico pelo ID.
   */
  async create(createRoomDto: CreateRoomDto): Promise<Room> {
    const { roomNumber, type, pricePerNight, description } = createRoomDto;

    // 1. Verificar se o número do quarto já existe
    const existingRoom = await this.roomsRepository.findOneBy({ roomNumber });
    if (existingRoom) {
      throw new ConflictException(
        `O quarto número "${roomNumber}" já está cadastrado`,
      );
    }

    // 2. Criar a nova entidade
    const newRoom = this.roomsRepository.create({
      roomNumber,
      type,
      pricePerNight,
      description,
      // O status é 'available' por padrão (definido na entidade)
    });

    // 3. Salvar no banco
    await this.roomsRepository.save(newRoom);
    return newRoom;
  }
    async update(id: string, updateRoomDto: UpdateRoomDto): Promise<Room> {
        // 1. Busca o quarto pelo ID. O findOne já lança 404 se não achar.
        const room = await this.findOne(id);

        // 2. Mescla os dados antigos com os novos
        // (O 'roomNumber' não pode ser duplicado, mas o DTO deve validar isso se for alterado)
        Object.assign(room, updateRoomDto);

        // 3. Salva as alterações
        return this.roomsRepository.save(room);
    }
    /**
     * Encontra um quarto específico pelo ID.
     */
  async findOne(id: string): Promise<Room> {
    const room = await this.roomsRepository.findOneBy({ id });
    if (!room) {
      throw new NotFoundException(`Quarto com ID "${id}" não encontrado`);
    }
    return room;
  }

  /**
   * (Para o Erro 3)
   * Encontra quartos disponíveis (lógica simplificada por enquanto)
   */
  async remove(id: string): Promise<void> {
    // 1. O findOne valida se o quarto existe antes de tentar deletar
    await this.findOne(id);
    
    // 2. Deleta o quarto
    const result = await this.roomsRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Quarto com ID "${id}" não encontrado`);
    }
  }
  async findAvailableRooms(
    startDate: Date,
    endDate: Date,
  ): Promise<Room[]> {
    // TODO: Implementar a lógica real de verificação de datas cruzadas
    // Por enquanto, apenas retornamos quartos com status 'available'

    console.log(startDate, endDate); // Apenas para ver as datas chegando

    return this.roomsRepository.find({
      where: {
        status: RoomStatus.AVAILABLE,
      },
    });
  }

  // (Aqui também adicionaremos create, update, delete, etc.)
}