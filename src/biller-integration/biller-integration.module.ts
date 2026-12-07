import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BillerAdapterFactory } from './adapters/biller-adapter.factory.js';
import { BillerIntegrationService } from './biller-integration.service.js';

@Module({
  providers: [
    {
      provide: BillerAdapterFactory,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new BillerAdapterFactory(
          {
            electroCo: config.get<string>('electroCoUrl') ?? 'http://localhost:4001',
            aquaCo: config.get<string>('aquaCoUrl') ?? 'http://localhost:4002',
            topUpNet: config.get<string>('topUpNetUrl') ?? 'http://localhost:4003',
          },
          config.get<number>('billerTimeoutMs') ?? 10000,
        ),
    },
    BillerIntegrationService,
  ],
  exports: [BillerIntegrationService],
})
export class BillerIntegrationModule {}