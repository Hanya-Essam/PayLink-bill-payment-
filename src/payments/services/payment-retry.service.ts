import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { BillerIntegrationService } from '../../biller-integration/biller-integration.service.js';
import { CommandInvoker } from '../commands/command-invoker.js';
import { RequeryPaymentCommand } from '../commands/requery-payment.command.js';
import { Payment, PaymentStatus } from '../entities/payment.entity.js';
import { PaymentStatusHistory } from '../entities/payment-status-history.entity.js';
import { ResolvePaymentUsecase } from '../usecases/resolve-payment.usecase.js';
import { PaymentAuditService } from './payment-audit.service.js';

@Injectable()
export class PaymentRetryService {
  private readonly logger = new Logger(PaymentRetryService.name);

  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @InjectRepository(PaymentStatusHistory)
    private readonly history: Repository<PaymentStatusHistory>,
    private readonly audit: PaymentAuditService,
    private readonly billers: BillerIntegrationService,
    private readonly resolvePayment: ResolvePaymentUsecase,
    private readonly invoker: CommandInvoker,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async retryUnknownPayments(now = new Date()): Promise<void> {
    const payments = await this.payments.find({
      where: {
        status: PaymentStatus.UNKNOWN,
        nextRetryAt: LessThanOrEqual(now),
      },
      relations: { customer: true, agent: true, service: { biller: true } },
    });

    const commands = payments.map(
      (payment) =>
        new RequeryPaymentCommand(payment, this.billers, this.resolvePayment, (p) =>
          this.scheduleNextRetry(p, now),
        ),
    );
    await this.invoker.run(commands);
  }

  private async scheduleNextRetry(payment: Payment, now: Date): Promise<void> {
    payment.retryCount += 1;
    payment.nextRetryAt =
      payment.retryCount === 1
        ? new Date((payment.unknownAt ?? now).getTime() + 5 * 60_000)
        : payment.retryCount === 2
          ? new Date((payment.unknownAt ?? now).getTime() + 15 * 60_000)
          : null;

    await this.payments.save(payment);
    await this.history.save(
      this.history.create({
        payment,
        fromStatus: PaymentStatus.UNKNOWN,
        toStatus: PaymentStatus.UNKNOWN,
        reason: `Unknown-payment re-query ${payment.retryCount} of 3`,
      }),
    );
    await this.audit.record(
      'PAYMENT_BILLER_REQUERY',
      `Unknown-payment re-query ${payment.retryCount} of 3: biller has no final answer yet.`,
      payment.id,
      null,
    );
    this.logger.log(`Payment ${payment.reference} re-query ${payment.retryCount} of 3`);
    if (payment.retryCount === 3) {
      await this.audit.record(
        'PAYMENT_RETRY_EXHAUSTED',
        'Three Unknown-payment retries exhausted; waiting for reconciliation.',
        payment.id,
        null,
      );
    }
  }
}