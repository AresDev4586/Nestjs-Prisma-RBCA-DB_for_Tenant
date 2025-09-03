import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { PERMISSIONS_KEY } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private prisma: PrismaService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredPermissions =
            this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
                context.getHandler(),
                context.getClass(),
            ]);

        if (!requiredPermissions) {
            return true; // no requiere permisos
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user; // aquí debe estar el usuario (ej: cargado desde un middleware o JWT)

        if (!user) {
            throw new ForbiddenException('Usuario no autenticado');
        }

        // Traer roles y permisos del usuario
        const userWithRoles = await this.prisma.user.findUnique({
            where: { id: user.id },
            include: {
                roles: {
                    include: {
                        role: {
                            include: {
                                permissions: { include: { permission: true } },
                            },
                        },
                    },
                },
            },
        });

        if (!userWithRoles) throw new ForbiddenException('Usuario no encontrado');

        const userPermissions = userWithRoles.roles.flatMap((ur) =>
            ur.role.permissions.map((rp) => rp.permission.action),
        );

        const hasPermission = requiredPermissions.every((p) =>
            userPermissions.includes(p),
        );

        if (!hasPermission) {
            throw new ForbiddenException('No tienes permisos');
        }

        return true;
    }
}
