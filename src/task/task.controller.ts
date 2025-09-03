import { Controller, Get, Post, Body, Req, Param } from '@nestjs/common';
import { TaskService } from './task.service';
import type { Request } from 'express';

@Controller(':tenant/tasks')
export class TaskController {
    constructor(private readonly taskService: TaskService) { }

    @Post()
    async create(@Req() req: Request, @Body() body: { title: string; content?: string }) {
        const tenantId = (req as any).tenantId; // inyectado por middleware
        return this.taskService.createTask(tenantId, body);
    }

    @Get()
    async findAll(@Req() req: Request) {
        const tenantId = (req as any).tenantId;
        return this.taskService.getTasks(tenantId);
    }
}
