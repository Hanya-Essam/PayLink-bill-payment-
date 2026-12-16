# 2. Factory (with a registry): pick the right adapter, add billers without edits

**Folder:** `src/biller-integration/adapters/biller-adapter.factory.ts` and `src/biller-integration/biller-registry.ts`

## Problem
Payments only knows the biller's name ("ElectroCo"). Something must turn that name into the
right adapter object. Hard case 8 also says: *a new biller must be added with only a new
integration and configuration; existing modules are unchanged.*

## Code before
The factory created the three adapters itself, from a fixed list of URLs:

```ts
export interface BillerUrls {
  electroCo: string;
  aquaCo: string;
  topUpNet: string;
}

export class BillerAdapterFactory {
  private readonly adapters = new Map<string, BillerAdapter>();

  constructor(urls: BillerUrls, timeoutMs = 10000) {
    this.register(new ElectroCoAdapter(urls.electroCo, timeoutMs));
    this.register(new AquaCoAdapter(urls.aquaCo, timeoutMs));
    this.register(new TopUpNetAdapter(urls.topUpNet, timeoutMs));
  }
  // ...
}
```

The service also kept its own list of account field names per biller. Adding a fourth
biller meant editing the factory, the `BillerUrls` interface, the module and the service.

## AI prompt and answer
**Tool:** Claude.
**Prompt (summary):** write the hard case 8 test: a new biller is added with only a new
adapter and configuration, and the existing service and factory are not changed. Then make
the code pass it.

**Answer (summary):** a test with a pretend `GasCoAdapter` that goes through the existing
service; the factory now receives a list of adapters; a new `biller-registry.ts` file holds
that list; each adapter declares its own `accountField`; the factory refuses two billers
with the same code.

## Our critique
- **Wrong:** the first version of the factory had the comment *"A new biller = one new
  adapter class + one line here. Nothing else changes."* That was not true: four files had
  to change. Writing the hard case 8 test first is what showed it.
- **Good:** the fix kept the same public method (`factory.get(code)`), so Payments did not
  change.
- **Confusing:** the test uses an invented biller name, GasCo, which is not in the brief.
  It is only a stand-in for "any new biller". NetCo is the real optional fourth biller.

## Final code
```ts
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
```

`biller-registry.ts`, the only place that lists billers:

```ts
export const BILLER_REGISTRY: BillerRegistration[] = [
  (config, timeoutMs) => new ElectroCoAdapter(config.get<string>('electroCoUrl') ?? 'http://localhost:4001', timeoutMs),
  (config, timeoutMs) => new AquaCoAdapter(config.get<string>('aquaCoUrl') ?? 'http://localhost:4002', timeoutMs),
  (config, timeoutMs) => new TopUpNetAdapter(config.get<string>('topUpNetUrl') ?? 'http://localhost:4003', timeoutMs),
];
```

**Adding a biller now:** one new adapter file, one line in the registry, its URL in `.env`,
and the admin adds it to the catalog with `POST /billers`.

**Tests:** `biller-adapter.factory.spec.ts`, `hard-case-8.spec.ts`. TDD commits:
`test: hard case 8 ... (TDD red)` then `refactor: billers come from one registry ... (TDD green)`.
