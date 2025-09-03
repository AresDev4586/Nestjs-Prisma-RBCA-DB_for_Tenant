import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { TaskModule } from './task/task.module';
import { TenantMiddleware } from './common/middleware/tenant.middleware';

@Module({
  imports: [TaskModule],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .forRoutes({ path: ':tenant/tasks', method: RequestMethod.ALL });
  }
}
