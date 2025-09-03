// src/common/middleware/tenant.middleware.ts
import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
    constructor(private readonly prismaService: PrismaService) { }

    use(req: Request, res: Response, next: NextFunction) {
        const tenantFromUrl = req.params.tenant;
        const tenantFromHeader = req.header('x-tenant-id');

        if (!tenantFromUrl) {
            throw new BadRequestException('Tenant name is required in the URL');
        }

        if (!tenantFromHeader) {
            throw new BadRequestException('X-Tenant-ID header is required');
        }

        if (tenantFromUrl !== tenantFromHeader) {
            throw new BadRequestException(
                `Tenant mismatch: URL (${tenantFromUrl}) vs Header (${tenantFromHeader})`,
            );
        }

        // ✅ Tenant validado
        (req as any).tenantId = tenantFromUrl;

        // ✅ Prisma dinámico para ese tenant
        (req as any).prisma = this.prismaService.getClient(tenantFromUrl);

        next();
    }
}
