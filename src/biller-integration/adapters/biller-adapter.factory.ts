import type { BillerAdapter } from '../interfaces/biller-adapter.interface.js';

// Factory pattern: give a biller code, get the right adapter.
// The adapters come from biller-registry.ts, so this file never changes for a new biller.
export class BillerAdapterFactory {
  private readonly adapters = new Map<string, BillerAdapter>();

  constructor(adapters: BillerAdapter[]) {
    for (const adapter of adapters) {
      if (this.adapters.has(adapter.code)) {
        throw new Error(`Biller ${adapter.code} is registered twice`);
      }
      this.adapters.set(adapter.code, adapter);
    }
  }

  get(code: string): BillerAdapter {
    const adapter = this.adapters.get(code);
    if (!adapter) {
      throw new Error(`No adapter for biller ${code}`);
    }
    return adapter;
  }
}
