import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThanOrEqual, Repository } from 'typeorm';
import { Payment, PaymentStatus } from '../entities/payment.entity.js';
import { PaymentStatusHistory } from '../entities/payment-status-history.entity.js';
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
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async retryUnknownPayments(): Promise<void> {
    const now = new Date();
    const payments = await this.payments.find({
      where: {
        status: PaymentStatus.UNKNOWN,
        nextRetryAt: LessThanOrEqual(now),
      },
      relations: { customer: true, agent: true, service: true },
    });

    for (const payment of payments) {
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
        `Unknown-payment re-query ${payment.retryCount} of 3 scheduled.`,
        payment.id,
        null,
      );
      this.logger.log(
        `Payment ${payment.reference} re-query ${payment.retryCount} of 3`,
      );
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
}
