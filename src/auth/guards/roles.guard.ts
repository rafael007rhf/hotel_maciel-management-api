import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../users/enums/user-role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Pega os cargos permitidos da "etiqueta" @Roles(...)
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // 2. Se a rota não tiver nenhuma etiqueta @Roles(), permite o acesso
    if (!requiredRoles) {
      return true;
    }

    // 3. Pega o usuário que o JwtStrategy (nosso 1º guarda) colocou na requisição
    const { user } = context.switchToHttp().getRequest();

    // 4. Verifica se o cargo do usuário está na lista de cargos permitidos
    const hasRole = requiredRoles.some((role) => user.role === role);

    if (hasRole) {
      return true; // Permitido!
    }

    // 5. Se não estiver, bloqueia
    throw new ForbiddenException(
      'Você não tem permissão para acessar este recurso.',
    );
  }
}