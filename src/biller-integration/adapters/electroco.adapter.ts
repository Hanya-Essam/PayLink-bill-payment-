import type { BillerAdapter, PayOutcome, PayRequest, QueryResult } from '../interfaces/biller-adapter.interface.js';

export class ElectroCoAdapter implements BillerAdapter {
  readonly code = 'ELECTROCO';
  readonly accountField = 'meterNumber';

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 10000,
  ) {}

  async inquire(input: Record<string, string>): Promise<string> {
    const response = await fetch(`${this.baseUrl}/v1/bills/${input.meterNumber}`);
    const body = await response.json();
    return body.amountDue.toFixed(2);
  }

  async pay(request: PayRequest): Promise<PayOutcome> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/payments`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ reference: request.reference, meterNumber: request.input.meterNumber, amount: Number(request.amount) }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const body = await response.json();
      if (response.status === 200 && body.status === 'PAID') {
        return { result: 'CONFIRMED' };
      }
      return { result: 'REFUSED', reason: 'Meter number not found at ElectroCo' };
    } catch  {
      return { result: 'TIMEOUT' };
    }
  }

  async query(reference: string): Promise<QueryResult> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/payments/${reference}`, {
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const body = await response.json();
      return body.status === 'PAID' ? 'CONFIRMED' : 'NOT_FOUND';
    } catch {
      return 'UNREACHABLE';
    }
  }
}
