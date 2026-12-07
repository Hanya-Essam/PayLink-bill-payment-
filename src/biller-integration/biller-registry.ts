import type { ConfigService } from '@nestjs/config';
import { AquaCoAdapter } from './adapters/aquaco.adapter.js';
import { ELECTROCO_DEV_SIGNING_SECRET, ElectroCoAdapter } from './adapters/electroco.adapter.js';
import { TopUpNetAdapter } from './adapters/topupnet.adapter.js';
import type { BillerAdapter } from './interfaces/biller-adapter.interface.js';

export type BillerRegistration = (config: ConfigService, timeoutMs: number) => BillerAdapter;

// Hard case 8: to add a biller, write its adapter and add ONE line here (plus its URL in .env).
export const BILLER_REGISTRY: BillerRegistration[] = [
  (config, timeoutMs) =>
    new ElectroCoAdapter(
      config.get<string>('electroCoUrl') ?? 'http://localhost:4001',
      timeoutMs,
      config.get<string>('ELECTROCO_SIGNING_SECRET') ?? ELECTROCO_DEV_SIGNING_SECRET,
    ),
  (config, timeoutMs) => new AquaCoAdapter(config.get<string>('aquaCoUrl') ?? 'http://localhost:4002', timeoutMs),
  (config, timeoutMs) => new TopUpNetAdapter(config.get<string>('topUpNetUrl') ?? 'http://localhost:4003', timeoutMs),
];
