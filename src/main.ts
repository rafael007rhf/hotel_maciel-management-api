import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'; // 1. Importe

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe());

  // 2. Configuração do Swagger
  const config = new DocumentBuilder()
    .setTitle('Hotel Management API')
    .setDescription('Sistema de gerenciamento de reservas de hotel')
    .setVersion('1.0')
    .addBearerAuth() // Adiciona o botão de colocar o Token
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); // Acessível em /api

  await app.listen(3000);
}
bootstrap();