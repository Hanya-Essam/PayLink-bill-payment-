import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BillerAdapterFactory } from './adapters/biller-adapter.factory.js';
import type { PayOutcome, QueryResult } from './interfaces/biller-adapter.interface.js';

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
  // Each adapter says what it calls the account number, so there is no per-biller list here.
  payAccount(
    billerName: string,
    reference: string,
    accountNumber: string,
    amount: string,
  ): Promise<PayOutcome> {
    const adapter = this.factory.get(billerName.toUpperCase());
    return this.pay(adapter.code, reference, { [adapter.accountField]: accountNumber }, amount);
  }

  // Used by the re-query of Unknown payments: "did you receive payment X?"
  queryPayment(billerName: string, reference: string): Promise<QueryResult> {
    return this.factory.get(billerName.toUpperCase()).query(reference);
  }
}
