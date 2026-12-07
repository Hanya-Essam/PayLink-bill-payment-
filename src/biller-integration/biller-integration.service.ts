import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BillerAdapterFactory } from './adapters/biller-adapter.factory.js';
import type { PayOutcome, QueryResult } from './interfaces/biller-adapter.interface.js';
// PayLink keeps one account number per payment; each biller calls that field differently.
const ACCOUNT_FIELD: Record<string, string> = {
  ELECTROCO: 'meterNumber',
  AQUACO: 'accountNumber',
  TOPUPNET: 'phoneNumber',
};

@Injectable()
export class BillerIntegrationService {
  constructor(
    @Inject(BillerAdapterFactory) private readonly factory: BillerAdapterFactory,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  inquire(billerCode: string, input: Record<string, string>): Promise<string | null> {
    return this.factory.get(billerCode).inquire(input);
  }

  pay(
    billerCode: string,
    reference: string,
    input: Record<string, string>,
    amount: string,
  ): Promise<PayOutcome> {
    const baseUrl = this.config.get<string>('publicBaseUrl') ?? 'http://localhost:3000';
    return this.factory.get(billerCode).pay({
      reference,
      input,
      amount,
      callbackUrl: `${baseUrl}/payments/callback`,
    });
  }

  // Used by Payments: the catalog names billers ("ElectroCo"), the factory uses codes ("ELECTROCO").
  payAccount(
    billerName: string,
    reference: string,
    accountNumber: string,
    amount: string,
  ): Promise<PayOutcome> {
    const code = billerName.toUpperCase();
    const field = ACCOUNT_FIELD[code] ?? 'accountNumber';
    return this.pay(code, reference, { [field]: accountNumber }, amount);

  }
  
  queryPayment(billerName: string, reference: string): Promise<QueryResult> {
    return this.factory.get(billerName.toUpperCase()).query(reference);
  }
}