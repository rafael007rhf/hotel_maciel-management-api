import { Injectable } from '@nestjs/common';

@Injectable() // Marca a classe para ser "injetável" em controladores
export class AppService {
  getHealthCheck(): { status: string; timestamp: string } {
    // Retorna um objeto simples
    return {
      status: 'online',
      timestamp: new Date().toISOString(),
    };
  }
}