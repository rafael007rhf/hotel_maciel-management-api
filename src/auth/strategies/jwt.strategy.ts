import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../users/user.entity';
import { ConfigService } from '@nestjs/config';

// Definindo como é o payload (o conteúdo) do nosso token
interface JwtPayload {
  userId: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    configService: ConfigService,
  ) {
    super({
      // 1. Tira o 'Bearer ' do cabeçalho
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // 2. Não ignora tokens expirados
      ignoreExpiration: false,
      // 3. Usa a mesma chave secreta do auth.module
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  /**
   * Este método é o coração do AuthGuard('jwt')
   * Ele pega o payload (que já foi validado) e o transforma
   * no objeto 'request.user'
   */
  async validate(payload: JwtPayload): Promise<User> {
    const { userId } = payload; // Pega o ID do usuário de dentro do token

    // Busca o usuário completo no banco de dados
    const user = await this.usersRepository.findOneBy({ id: userId });

    if (!user) {
      // Se o usuário foi deletado, mas o token ainda é válido
      throw new UnauthorizedException('Usuário não encontrado.');
    }

    // O que for retornado aqui será injetado em 'request.user'
    // e é o que o @GetUser() vai receber
    return user;
  }
}