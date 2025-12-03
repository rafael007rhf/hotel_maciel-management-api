import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/enums/user-role.enum';

// Esta é a "chave" que usaremos para ler os metadados
export const ROLES_KEY = 'roles';

// Esta é a função que cria o decorador @Roles('admin', 'manager')
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);