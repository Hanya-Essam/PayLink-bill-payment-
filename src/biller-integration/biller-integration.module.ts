import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BillerAdapterFactory } from './adapters/biller-adapter.factory.js';
import { BillerIntegrationService } from './biller-integration.service.js';
import { BILLER_REGISTRY } from './biller-registry.js';

@Module({
  providers: [
    {
      provide: BillerAdapterFactory,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const timeoutMs = config.get<number>('billerTimeoutMs') ?? 10000;
        return new BillerAdapterFactory(BILLER_REGISTRY.map((register) => register(config, timeoutMs)));
      },
    },
    BillerIntegrationService,
  ],
  exports: [BillerIntegrationService],
})
export class BillerIntegrationModule {}
