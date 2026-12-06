import type { BillerAdapter, PayOutcome, PayRequest } from './biller-adapter.interface.js';

export interface CallbackResult {
  reference: string;
  outcome: 'CONFIRMED' | 'REFUSED';
  reason?: string;
}

export class TopUpNetAdapter implements BillerAdapter {
  readonly code = 'TOPUPNET';

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 10000,
  ) {}

  // Top-ups have no bill: the customer chooses the amount
  async inquire(): Promise<null> {
    return null;
  }

  async pay(request: PayRequest): Promise<PayOutcome> {
    try {
      const response = await fetch(`${this.baseUrl}/topups`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reference: request.reference,
          msisdn: request.input.phoneNumber,
          amount: Number(request.amount),
          callbackUrl: request.callbackUrl,
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const body = await response.json();
      if (response.status === 202 && body.status === 'ACCEPTED') {
        return { result: 'ACCEPTED' };
      }
      return { result: 'REFUSED', reason: 'TopUpNet refused the top-up' };
    } catch {
      return { result: 'TIMEOUT' };
    }
  }

  decodeCallback(body: { reference?: string; status?: string; reason?: string }): CallbackResult {
    if (!body.reference || (body.status !== 'SUCCESS' && body.status !== 'FAILED')) {
      throw new Error('Malformed TopUpNet callback');
    }
    return body.status === 'SUCCESS'
      ? { reference: body.reference, outcome: 'CONFIRMED' }
      : { reference: body.reference, outcome: 'REFUSED', reason: body.reason ?? 'Top-up failed' };
  }
}

/** Accept each callback only once (hard case 6). Later the payment status in the database does this. */
export class TopUpNetCallbackHandler {
  private readonly done = new Set<string>();

  constructor(
    private readonly adapter: TopUpNetAdapter,
    private readonly secret: string,
  ) {}

  handle(secretHeader: string | undefined, body: unknown): 'APPLIED' | 'DUPLICATE_IGNORED' {
    if (secretHeader !== this.secret) {
      throw new Error('Bad callback secret');
    }
    const result = this.adapter.decodeCallback(body as { reference?: string; status?: string });
    if (this.done.has(result.reference)) {
      console.log(`Duplicate callback for ${result.reference} ignored`);
      return 'DUPLICATE_IGNORED';
    }
    this.done.add(result.reference);
    return 'APPLIED';
  }
}