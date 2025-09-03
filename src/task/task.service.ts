import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';

@Injectable()
export class TaskService {
    constructor(private prisma: PrismaService) { }

    // Crear una tarea
    async createTask(user: User, data: { title: string; content?: string }) {
        // Verificar si el usuario tiene permiso para crear
        const hasPermission = await this.checkPermission(user.id, 'create:task');
        if (!hasPermission) throw new ForbiddenException('No tienes permiso para crear tareas');

        return this.prisma.task.create({
            data: {
                title: data.title,
                content: data.content,
                ownerId: user.id,
            },
        });
    }

    // Listar tareas
    async getTasks(user: User) {
        const canReadAny = await this.checkPermission(user.id, 'read:task:any');
        const canReadOwn = await this.checkPermission(user.id, 'read:task:own');

        if (canReadAny) {
            return this.prisma.task.findMany({
                include: { owner: true },
            });
        } else if (canReadOwn) {
            return this.prisma.task.findMany({
                where: { ownerId: user.id },
                include: { owner: true },
            });
        }

        throw new ForbiddenException('No tienes permisos para ver tareas');
    }

    // Helper: verificar permisos de usuario
    private async checkPermission(userId: string, action: string): Promise<boolean> {
        const userWithRoles = await this.prisma.user.findUnique({
            where: { id: userId },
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

        if (!userWithRoles) return false;

        const permissions = userWithRoles.roles.flatMap((ur) =>
            ur.role.permissions.map((rp) => rp.permission.action),
        );

        return permissions.includes(action);
    }
}
