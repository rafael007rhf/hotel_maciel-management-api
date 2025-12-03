import { Module, forwardRef } from '@nestjs/common'; // 1. Importe forwardRef
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module'; // (Esta importação será encapsulada)
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';



@Module({
  imports: [
    // 2. Encapsule o UsersModule com forwardRef
    forwardRef(() => UsersModule),
    
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' },
      }),
    }),
    ConfigModule
  ],
  providers: [AuthService, JwtStrategy,],
  controllers: [AuthController],

  // 3. Exporte os módulos de autenticação para o UsersModule poder usá-los
  exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule {}