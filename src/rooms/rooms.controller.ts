import {
  Controller,
  Post,
  Body,
  UseGuards,
  ValidationPipe,
  Get,
  Param,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/enums/user-role.enum';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto'; // 5. Importe

// 1. Protege todas as rotas deste controlador
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('rooms')
export class RoomsController {
  constructor(private roomsService: RoomsService) {}

  /**
   * Rota POST: Cria um novo quarto
   * Apenas Admin e Gerente podem acessar.
   */
  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  create(
    @Body(ValidationPipe) // 2. Valida o DTO automaticamente
    createRoomDto: CreateRoomDto,
  ) {
    return this.roomsService.create(createRoomDto);
  }
  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST)
  findAll() {
    return this.roomsService.findAll();
  }

  /**
   * Rota GET: Busca um quarto por ID
   * Qualquer usuário logado pode ver (inclusive Clientes).
   * Note que NÃO há @Roles() aqui.
   */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.roomsService.findOne(id);
  }
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateRoomDto: UpdateRoomDto,
  ) {
    return this.roomsService.update(id, updateRoomDto);
  }

  /**
   * Rota DELETE: Remove um quarto por ID
   * Apenas Admin pode acessar.
   */
  @Delete(':id')
  @Roles(UserRole.ADMIN) // Apenas Admins podem deletar
  @HttpCode(HttpStatus.NO_CONTENT) // Retorna 204 No Content
  remove(@Param('id') id: string) {
    return this.roomsService.remove(id);
  }

  // (Aqui adicionaremos as rotas GET, PATCH, DELETE)
}