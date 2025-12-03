import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service'; // Importa o serviço de usuários
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto'; // O DTO que já criamos

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService, // Injeta o serviço de usuários
    private jwtService: JwtService, // Injeta o serviço de JWT
  ) {}

  /**
   * Valida o usuário e a senha
   */
  async validateUser(email: string, pass: string): Promise<any> {
    // 1. Encontra o usuário pelo email
    //    (Usamos o método que já criamos no users.service)
    const user = await this.usersService.findOneByEmail(email);

    // 2. Compara a senha enviada (pass) com a senha criptografada (user.password)
    if (user && (await bcrypt.compare(pass, user.password))) {
      // 3. Se as senhas baterem, retorna o usuário (sem a senha)
      const { password, ...result } = user;
      return result;
    }
    // 4. Se não bater, retorna nulo
    return null;
  }

  /**
   * Gera o token de acesso após o login
   */
  async login(loginDto: LoginDto) {
    // 1. Valida as credenciais
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // 2. Define o "payload" do token (o que vai dentro do crachá)
    const payload = { 
      sub: user.id, // 'sub' (subject) é o ID do usuário
      email: user.email, 
      role: user.role, // O cargo dele!
    };

    // 3. Gera e retorna o token de acesso
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}