import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller() // Responde à rota raiz (ex: "/")
export class AppController {
  // Injeta o AppService para usar seus métodos
  constructor(private readonly appService: AppService) {}

  // Mapeia o método GET para a rota raiz
  @Get()
  getHealthCheck() {
    // Chama a lógica de negócio do serviço
    return this.appService.getHealthCheck();
  }
}