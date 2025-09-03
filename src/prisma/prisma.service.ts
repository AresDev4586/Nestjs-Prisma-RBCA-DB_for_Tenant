import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class PrismaService implements OnModuleDestroy {
    private clients = new Map<string, PrismaClient>();

    getClient(tenantId: string): PrismaClient {
        const tenantsDir = path.resolve(process.cwd(), 'prisma/tenants');
        const dbPath = path.join(tenantsDir, `${tenantId}.db`);

        // Asegurar que la carpeta exista
        if (!fs.existsSync(tenantsDir)) {
            fs.mkdirSync(tenantsDir, { recursive: true });
        }

        // Si no existe la db, error controlado
        if (!fs.existsSync(dbPath)) {
            throw new Error(
                `Database file for tenant "${tenantId}" not found at ${dbPath}. 
        Run "npm run create-tenant ${tenantId}" first.`,
            );
        }

        if (!this.clients.has(tenantId)) {
            this.clients.set(
                tenantId,
                new PrismaClient({
                    datasources: { db: { url: `file:${dbPath}` } },
                }),
            );
        }

        return this.clients.get(tenantId)!;
    }

    async onModuleDestroy() {
        for (const client of this.clients.values()) {
            await client.$disconnect();
        }
    }
}
