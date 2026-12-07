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

// Answer to "did you receive payment X?" (used to settle Unknown payments)
export type QueryResult =
  | 'CONFIRMED'    // biller has it and it is paid
  | 'REFUSED'      // biller has it and it failed
  | 'PENDING'      // biller has it but is not finished (TopUpNet)
  | 'NOT_FOUND'    // biller never received it
  | 'UNREACHABLE'; // no answer: we still do not know

export interface BillerAdapter {
  readonly code: string; // 'ELECTROCO', 'AQUACO', 'TOPUPNET'
  readonly accountField: string; // what this biller calls the customer's account number
  inquire(input: Record<string, string>): Promise<string | null>;
  pay(request: PayRequest): Promise<PayOutcome>;
  query(reference: string): Promise<QueryResult>;
}