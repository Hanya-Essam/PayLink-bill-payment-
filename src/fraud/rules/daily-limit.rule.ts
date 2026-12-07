import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../../payments/entities/payment.entity.js';
import { PaymentStatus } from '../../payments/entities/payment-status.enum.js';
import { parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

const BASIC_LIMIT_MINOR = 500_000n;
const VERIFIED_LIMIT_MINOR = 3_000_000n;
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
  ) {
    super();
  }

  protected async evaluate({ customer, totalAmount, now }: FraudCheckRequest): Promise<string | null> {
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const today = await this.payments
      .createQueryBuilder('payment')
      .select('COALESCE(SUM(payment.totalAmount), 0)', 'total')
      .where('payment.customerId = :customerId', { customerId: customer.id })
      .andWhere('payment.createdAt >= :start', { start: startOfDay })
      .andWhere('payment.status IN (:...statuses)', { statuses: COUNTED_STATUSES })
      .getRawOne<{ total: string }>();

    const usedMinor = parseDecimalToMinorUnits(today?.total ?? '0');
    const limitMinor = customer.isVerified ? VERIFIED_LIMIT_MINOR : BASIC_LIMIT_MINOR;
    if (usedMinor + parseDecimalToMinorUnits(totalAmount) > limitMinor) {
      return 'Payment would exceed the applicable daily limit';
    }
    return null;
  }
}