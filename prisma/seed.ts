import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    // 📌 1. Crear permisos
    const permissions = [
        { action: 'create:task', description: 'Crear tareas' },
        { action: 'read:task:own', description: 'Ver tus propias tareas' },
        { action: 'read:task:any', description: 'Ver todas las tareas' },
        { action: 'update:task:own', description: 'Actualizar tus propias tareas' },
        { action: 'update:task:any', description: 'Actualizar cualquier tarea' },
        { action: 'delete:task:own', description: 'Eliminar tus propias tareas' },
        { action: 'delete:task:any', description: 'Eliminar cualquier tarea' },
    ];

    for (const p of permissions) {
        await prisma.permission.upsert({
            where: { action: p.action },
            update: {},
            create: p,
        });
    }
    console.log('✅ Permisos creados');

    // 📌 2. Crear roles
    const adminRole = await prisma.role.upsert({
        where: { name: 'admin' },
        update: {},
        create: { name: 'admin', description: 'Administrador con acceso completo' },
    });

    const userRole = await prisma.role.upsert({
        where: { name: 'user' },
        update: {},
        create: { name: 'user', description: 'Usuario básico con permisos limitados' },
    });
    console.log('✅ Roles creados');

    // 📌 3. Vincular permisos a roles
    const allPermissions = await prisma.permission.findMany();

    // Admin → todos los permisos
    for (const perm of allPermissions) {
        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
            update: {},
            create: { roleId: adminRole.id, permissionId: perm.id },
        });
    }

    // User → solo permisos básicos
    const basicPerms = ['create:task', 'read:task:own', 'update:task:own', 'delete:task:own'];
    for (const perm of allPermissions.filter(p => basicPerms.includes(p.action))) {
        await prisma.rolePermission.upsert({
            where: { roleId_permissionId: { roleId: userRole.id, permissionId: perm.id } },
            update: {},
            create: { roleId: userRole.id, permissionId: perm.id },
        });
    }
    console.log('✅ Permisos asignados a roles');

    // 📌 4. Crear usuarios
    const adminUser = await prisma.user.upsert({
        where: { email: 'admin@demo.com' },
        update: {},
        create: { email: 'admin@demo.com', name: 'Admin User' },
    });

    const normalUser = await prisma.user.upsert({
        where: { email: 'user@demo.com' },
        update: {},
        create: { email: 'user@demo.com', name: 'Normal User' },
    });

    // 📌 5. Vincular usuarios con roles
    await prisma.userRole.upsert({
        where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
        update: {},
        create: { userId: adminUser.id, roleId: adminRole.id },
    });

    await prisma.userRole.upsert({
        where: { userId_roleId: { userId: normalUser.id, roleId: userRole.id } },
        update: {},
        create: { userId: normalUser.id, roleId: userRole.id },
    });

    console.log('✅ Usuarios creados y roles asignados');
}

main()
    .catch((e) => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
