import { Module, forwardRef } from '@nestjs/common'; // 1. Importe forwardRef
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AuthModule } from '../auth/auth.module'; // 2. Importe o AuthModule

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    
    // 3. Importe o AuthModule usando forwardRef
    forwardRef(() => AuthModule),
  ],
  providers: [
    UsersService,
    RolesGuard,
    // NÃO precisamos mais do JwtStrategy aqui, ele virá do AuthModule
  ],
  controllers: [UsersController],
  exports: [UsersService, TypeOrmModule
  ],
})
export class UsersModule {}