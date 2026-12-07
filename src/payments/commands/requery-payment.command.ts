import type { BillerIntegrationService } from '../../biller-integration/biller-integration.service.js';
import type { Payment } from '../entities/payment.entity.js';
import type { ResolvePaymentUsecase } from '../usecases/resolve-payment.usecase.js';
import type { Command } from './command.interface.js';

export class RequeryPaymentCommand implements Command {
  readonly name: string;

  constructor(
    private readonly payment: Payment,
    private readonly billers: Pick<BillerIntegrationService, 'queryPayment'>,
    private readonly resolve: Pick<ResolvePaymentUsecase, 'complete' | 'fail'>,
    private readonly scheduleNext: (payment: Payment) => Promise<void>,
  ) {
    this.name = `requery:${payment.reference}`;
  }

  async execute(): Promise<void> {
    const answer = await this.billers.queryPayment(this.payment.service.biller.name, this.payment.reference);
    if (answer === 'CONFIRMED') {
      await this.resolve.complete(this.payment.id);
      return;
    }
    if (answer === 'REFUSED') {
      await this.resolve.fail(this.payment.id, 'The biller did not accept the payment');
      return;
    }
    await this.scheduleNext(this.payment);
  }
}
