import type { BillerAdapter, PayOutcome, PayRequest, QueryResult } from '../interfaces/biller-adapter.interface.js';

export interface CallbackResult {
  reference: string;
  outcome: 'CONFIRMED' | 'REFUSED';
  reason?: string;
}

export class TopUpNetAdapter implements BillerAdapter {
  readonly code = 'TOPUPNET';
  readonly accountField = 'phoneNumber';

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 10000,
  ) {}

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

  async query(reference: string): Promise<QueryResult> {
    try {
      const response = await fetch(`${this.baseUrl}/topups/${reference}`, {
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const body = await response.json();
      if (body.status === 'SUCCESS') return 'CONFIRMED';
      if (body.status === 'FAILURE') return 'REFUSED';
      if (body.status === 'PENDING') return 'PENDING';
      return 'NOT_FOUND';
    } catch {
      return 'UNREACHABLE';
    }
  }

  decodeCallback(body: { reference?: string; result?: string; reason?: string }): CallbackResult {
    const success = body.result === 'SUCCESS' || body.result === 'COMPLETED';
    const failure = body.result === 'FAILURE' || body.result === 'FAILED';
    if (!body.reference || (!success && !failure)) {
      throw new Error('Malformed TopUpNet callback');
    }
    return success
      ? { reference: body.reference, outcome: 'CONFIRMED' }
      : { reference: body.reference, outcome: 'REFUSED', reason: body.reason ?? 'Top-up failed' };
  }
}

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
    const result = this.adapter.decodeCallback(body as { reference?: string; result?: string });
    if (this.done.has(result.reference)) {
      console.log(`Duplicate callback for ${result.reference} ignored`);
      return 'DUPLICATE_IGNORED';
    }
    this.done.add(result.reference);
    return 'APPLIED';
  }
}