import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BillerIntegrationModule } from './biller-integration/biller-integration.module.js';
@Module({
  imports: [BillerIntegrationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
