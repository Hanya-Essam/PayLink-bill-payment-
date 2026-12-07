import type { BillerAdapter } from '../interfaces/biller-adapter.interface.js';
import { AquaCoAdapter } from './aquaco.adapter.js';
import { ElectroCoAdapter } from './electroco.adapter.js';
import { TopUpNetAdapter } from './topupnet.adapter.js';

export interface BillerUrls {
  electroCo: string;
  aquaCo: string;
  topUpNet: string;
}

// Factory pattern: give a biller code, get the right adapter.
// A new biller = one new adapter class + one line here. Nothing else changes.
export class BillerAdapterFactory {
  private readonly adapters = new Map<string, BillerAdapter>();

  constructor(urls: BillerUrls, timeoutMs = 10000) {
    this.register(new ElectroCoAdapter(urls.electroCo, timeoutMs));
    this.register(new AquaCoAdapter(urls.aquaCo, timeoutMs));
    this.register(new TopUpNetAdapter(urls.topUpNet, timeoutMs));
  }

  get(code: string): BillerAdapter {
    const adapter = this.adapters.get(code);
    if (!adapter) {
      throw new Error(`No adapter for biller ${code}`);
    }
    return adapter;
  }

  private register(adapter: BillerAdapter): void {
    this.adapters.set(adapter.code, adapter);
  }
}