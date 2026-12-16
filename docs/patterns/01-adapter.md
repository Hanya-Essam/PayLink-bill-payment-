# 1. Adapter: one way to talk to every biller

**Folder:** `src/biller-integration/adapters/` and `src/biller-integration/interfaces/biller-adapter.interface.ts`

## Problem
PayLink must pay three billers that behave very differently (brief section 2.3):

| Biller | Protocol | Behaviour |
|---|---|---|
| ElectroCo | REST, JSON | Fast, answers "paid" at once |
| AquaCo | SOAP-style XML | Slow (2 to 4 s), its own field names and error codes |
| TopUpNet | REST, asynchronous | Answers "accepted", then calls our callback URL later |

If Payments talked to each one directly, it would need three sets of HTTP, XML and callback
code, and every new biller would mean changing Payments.

## Code before
Payments never called a biller. After holding the money, the payment was marked
`SentToBiller` and the flow stopped (`initiate-payment.usecase.ts`, first version):

```ts
payment.status = PaymentStatus.SENT_TO_BILLER;
await this.payments.save(payment);
await this.recordTransition(
  payment,
  PaymentStatus.FUNDS_HELD,
  PaymentStatus.SENT_TO_BILLER,
  'Payment sent to biller',
);
return this.toResponse(payment);
```

## AI prompt and answer
**Tool:** Claude.
**Prompt (summary of our request):** build the Biller Integration module for PayLink in
NestJS. Use one common interface for all billers, write one adapter per biller (ElectroCo
REST JSON, AquaCo XML, TopUpNet with callbacks), add mock biller servers for testing, and
write the tests first.

**Answer (summary):** a `BillerAdapter` interface with `inquire`, `pay` and later `query`;
three adapter classes; a `PayOutcome` type (`CONFIRMED`, `REFUSED`, `ACCEPTED`, `TIMEOUT`); a
mock server with three ports (4001, 4002, 4003); and tests for hard cases 2, 3 and 6.

## Our critique
- **Wrong:** the first mock server used `require(...)`, which crashed with
  "require is not defined" because the project uses ES modules. We changed it to
  `import http from 'node:http'`.
- **Wrong:** imports without the `.js` ending failed with "Cannot find module" (TS2307),
  because the project uses `moduleResolution: bundler` with `.js` imports.
- **Risky:** the AI put a per-biller field map (`meterNumber`, `accountNumber`,
  `phoneNumber`) inside the shared service. It worked, but it meant every new biller had
  to change the service. We found this later with the hard case 8 test and moved the field
  into each adapter (`accountField`).
- **Unnecessary:** a lot of explanatory comments in the code. We kept only the short ones.

## Final code
The interface every adapter follows:

```ts
export interface BillerAdapter {
  readonly code: string;
  readonly accountField: string;
  inquire(input: Record<string, string>): Promise<string | null>;
  pay(request: PayRequest): Promise<PayOutcome>;
  query(reference: string): Promise<QueryResult>;
}
```

Payments now uses the same call for every biller:

```ts
const outcome = await this.billers.payAccount(
  service.biller.name,
  payment.reference,
  payment.accountNumber,
  payment.billAmount,
);
switch (outcome.result) {
  case 'CONFIRMED':
    return this.resolvePayment.complete(payment.id);
  case 'REFUSED':
    return this.resolvePayment.fail(payment.id, outcome.reason);
  case 'TIMEOUT':
    return this.resolvePayment.unknown(payment.id);
  case 'ACCEPTED':
    return this.toResponse(payment);
}
```

**Tests:** `electroco.adapter.spec.ts`, `aquaco.adapter.spec.ts`, `topupnet.adapter.spec.ts`,
`adapters-query.spec.ts` (hard cases 2, 3 and 6).
