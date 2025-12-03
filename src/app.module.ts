import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { RoomsModule } from './rooms/rooms.module'; // 1. IMPORTE AQUI
import { BookingsModule } from './bookings/bookings.module';

@Module({
  imports: [
    // 1. Módulo de Configuração (para .env)
    ConfigModule.forRoot({
      isGlobal: true, 
      envFilePath: '.env', 
    }),

    // 2. Módulo de Conexão com o Banco (TypeORM)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService], 
      useFactory: (configService: ConfigService) => ({
        type: 'postgres', 
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'], 
        synchronize: true, // IMPORTANTE: true (apenas em desenvolvimento)
                           // Isto cria as tabelas automaticamente!
      }),
    }),

    // 3. Nossos Módulos de Negócio
    UsersModule,
    AuthModule,
    RoomsModule,
    BookingsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}