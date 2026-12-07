// The rulebook every biller messenger must follow (Adapter pattern)

export interface PayRequest {
  reference: string;               // PayLink's payment reference
  input: Record<string, string>;   // e.g. { meterNumber: '12345' }
  amount: string;                  // e.g. '350.00'
  callbackUrl?: string;            // only needed by TopUpNet
}

export type PayOutcome =
  | { result: 'CONFIRMED' }                  // biller says paid
  | { result: 'REFUSED'; reason: string }    // biller says no, with a reason
  | { result: 'ACCEPTED' }                   // biller will tell us later (callback)
  | { result: 'TIMEOUT' };                   // no answer in time: we do not know
export type QueryResult = 'CONFIRMED' | 'REFUSED' | 'PENDING' | 'NOT_FOUND' | 'UNREACHABLE';
export interface BillerAdapter {
  readonly code: string; // 'ELECTROCO', 'AQUACO', 'TOPUPNET'
  inquire(input: Record<string, string>): Promise<string | null>;
    query(reference: string): Promise<QueryResult>;
  pay(request: PayRequest): Promise<PayOutcome>;
}