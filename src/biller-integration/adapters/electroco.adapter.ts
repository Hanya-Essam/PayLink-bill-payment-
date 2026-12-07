import { createHmac } from 'node:crypto';
import type { BillerAdapter, PayOutcome, PayRequest, QueryResult } from '../interfaces/biller-adapter.interface.js';

// ElectroCo API v2 (change request): new field names, amounts in piasters, every request signed.
export const ELECTROCO_DEV_SIGNING_SECRET = 'electroco-dev-signing-secret';

export class ElectroCoAdapter implements BillerAdapter {
  readonly code = 'ELECTROCO';
  readonly accountField = 'meterNumber';

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 10000,
    private readonly signingSecret: string = ELECTROCO_DEV_SIGNING_SECRET,
  ) {}

  async inquire(input: Record<string, string>): Promise<string> {
    const response = await this.send('GET', `/v2/bills/${input.meterNumber}`);
    const body = await response.json();
    return fromPiasters(body.due_piasters);
  }

  async pay(request: PayRequest): Promise<PayOutcome> {
    try {
      const response = await this.send('POST', '/v2/transactions', {
        transaction_id: request.reference,
        meter_id: request.input.meterNumber,
        amount_piasters: toPiasters(request.amount),
      });
      const body = await response.json();
      if (response.status === 200 && body.state === 'SETTLED') {
        return { result: 'CONFIRMED' };
      }
      if (response.status === 401) {
        return { result: 'REFUSED', reason: 'ElectroCo rejected the request signature' };
      }
      return { result: 'REFUSED', reason: 'Meter number not found at ElectroCo' };
    } catch {
      return { result: 'TIMEOUT' };
    }
  }

  async query(reference: string): Promise<QueryResult> {
    try {
      const response = await this.send('GET', `/v2/transactions/${reference}`);
      const body = await response.json();
      return body.state === 'SETTLED' ? 'CONFIRMED' : 'NOT_FOUND';
    } catch {
      return 'UNREACHABLE';
    }
  }

  private send(method: 'GET' | 'POST', path: string, payload?: object): Promise<Response> {
    const body = payload ? JSON.stringify(payload) : '';
    const timestamp = Date.now().toString();
    const signature = createHmac('sha256', this.signingSecret)
      .update(`${timestamp}.${method}.${path}.${body}`)
      .digest('hex');
    const headers = {
      'content-type': 'application/json',
      'x-electroco-timestamp': timestamp,
      'x-electroco-signature': signature,
    };
    const signal = AbortSignal.timeout(this.timeoutMs);
    return method === 'POST'
      ? fetch(`${this.baseUrl}${path}`, { method: 'POST', headers, body, signal })
      : fetch(`${this.baseUrl}${path}`, { method: 'GET', headers, signal });
  }
}

function toPiasters(amount: string): number {
  const [pounds, piasters = ''] = amount.split('.');
  return Number(pounds) * 100 + Number(piasters.padEnd(2, '0').slice(0, 2));
}

function fromPiasters(piasters: number): string {
  return `${Math.floor(piasters / 100)}.${String(piasters % 100).padStart(2, '0')}`;
}
