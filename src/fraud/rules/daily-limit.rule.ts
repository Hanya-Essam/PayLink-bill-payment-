import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity.js';
import { PaymentStatus } from '../../payments/entities/payment-status.enum.js';
import { parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import { FRAUD_LIMITS, type FraudLimits } from '../fraud-limits.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

const COUNTED_STATUSES = [
  PaymentStatus.FUNDS_HELD,
  PaymentStatus.SENT_TO_BILLER,
  PaymentStatus.COMPLETED,
  PaymentStatus.UNKNOWN,
];

@Injectable()
export class DailyLimitRule extends FraudRule {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @Inject(FRAUD_LIMITS) private readonly limits: FraudLimits,
  ) {
    super();
  }

  protected async evaluate({
    customer,
    totalAmount,
    now,
  }: FraudCheckRequest): Promise<string | null> {
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const today = await this.payments
      .createQueryBuilder('payment')
      .select('COALESCE(SUM(payment.totalAmount), 0)', 'total')
      .where('payment.customerId = :customerId', { customerId: customer.id })
      .andWhere('payment.createdAt >= :start', { start: startOfDay })
      .andWhere('payment.status IN (:...statuses)', {
        statuses: COUNTED_STATUSES,
      })
      .getRawOne<{ total: string }>();

    const usedMinor = parseDecimalToMinorUnits(today?.total ?? '0');
    const limitMinor = customer.isVerified
      ? this.limits.dailyLimitVerifiedMinor
      : this.limits.dailyLimitBasicMinor;
    if (usedMinor + parseDecimalToMinorUnits(totalAmount) > limitMinor) {
      return 'Payment would exceed the applicable daily limit';
    }
    return null;
  }
}
