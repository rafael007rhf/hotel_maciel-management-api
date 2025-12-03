import {
  Controller,
  Post,
  Body,
  ValidationPipe,
  UseGuards,
  Get, 
  // Vamos precisar de GET e outros
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { Roles } from '../auth/decorators/roles.decorator'; // 1. Importe @Roles
import { RolesGuard } from '../auth/guards/roles.guard'; // 2. Importe o RolesGuard
import { UserRole } from './enums/user-role.enum'; // 3. Importe o Enum

// 4. ATUALIZE ESTA LINHA:
// O AuthGuard('jwt') DEVE vir PRIMEIRO (ele define req.user)
// O RolesGuard vem DEPOIS (ele lê req.user)
@UseGuards(AuthGuard('jwt'), RolesGuard) 
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  // 5. ADICIONE A ETIQUETA AQUI:
  @Roles(UserRole.ADMIN, UserRole.MANAGER) // Só Admin e Gerente podem criar
  create(
    @Body(ValidationPipe)
    createUserDto: CreateUserDto,
  ) {
    return this.usersService.create(createUserDto);
  }

  // (Vamos adicionar uma rota GET para todos verem, como exemplo)

  @Get()
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST) // Todos os funcionários podem ver a lista
  findAll() {
    return this.usersService.findAll(); // (Precisamos criar este método)
  }
}