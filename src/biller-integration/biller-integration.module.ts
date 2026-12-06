import { Module } from '@nestjs/common';
import { BillerAdapterFactory } from './biller-adapter.factory.js';

@Module({
  providers: [
    {
      // How Nest should build the factory: with the billers' addresses
      provide: BillerAdapterFactory,
      useFactory: () =>
        new BillerAdapterFactory(
          {
            electroCo: process.env.ELECTROCO_URL ?? 'http://localhost:4001',
            aquaCo: process.env.AQUACO_URL ?? 'http://localhost:4002',
            topUpNet: process.env.TOPUPNET_URL ?? 'http://localhost:4003',
          },
          Number(process.env.BILLER_TIMEOUT_MS ?? 10000), // 10 seconds by default
        ),
    },
  ],
  exports: [BillerAdapterFactory], // other modules may use it
})
export class BillerIntegrationModule {}