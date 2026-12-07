import type { BillerAdapter, PayOutcome, PayRequest, QueryResult } from '../interfaces/biller-adapter.interface.js';

export const AQUACO_ERRORS: Record<string, string> = {
  E102: 'The amount is higher than your water bill',
  E103: 'Your water account is suspended',
};

export class AquaCoAdapter implements BillerAdapter {
  readonly code = 'AQUACO';
  readonly accountField = 'accountNumber';

  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs: number = 10000,
  ) {}

  async inquire(input: Record<string, string>): Promise<string> {
    const xml = await this.send(`<BillInquiry><AccountNo>${input.accountNumber}</AccountNo></BillInquiry>`);
    const code = this.readTag(xml, 'ResultCode');
    if (code !== '0') {
      throw new Error(AQUACO_ERRORS[code] ?? `AquaCo error ${code}`);
    }
    return Number(this.readTag(xml, 'DueAmount')).toFixed(2);
  }

  async pay(request: PayRequest): Promise<PayOutcome> {
    try {
      const xml = await this.send(
        `<PayBill><AccountNo>${request.input.accountNumber}</AccountNo><PaidAmount>${request.amount}</PaidAmount><TransactionRef>${request.reference}</TransactionRef></PayBill>`,
      );
      const code = this.readTag(xml, 'ResultCode');
      if (code === '0') {
        return { result: 'CONFIRMED' };
      }
      return { result: 'REFUSED', reason: AQUACO_ERRORS[code] ?? `AquaCo error ${code}` };
    } catch  {
      return { result: 'TIMEOUT' };
    }
  }

  async query(reference: string): Promise<QueryResult> {
    try {
      const xml = await this.send(`<QueryPayment><TransactionRef>${reference}</TransactionRef></QueryPayment>`);
      return this.readTag(xml, 'Status') === 'PAID' ? 'CONFIRMED' : 'NOT_FOUND';
    } catch {
      return 'UNREACHABLE';
    }
  }

  private async send(inside: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/soap`, {
      method: 'POST',
      headers: { 'content-type': 'text/xml' },
      body: `<?xml version="1.0"?><Envelope><Body>${inside}</Body></Envelope>`,
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    return response.text();
  }

  private readTag(xml: string, name: string): string {
    const match = xml.match(new RegExp(`<${name}>([^<]*)</${name}>`));
    return match ? match[1] : '';
  }
}