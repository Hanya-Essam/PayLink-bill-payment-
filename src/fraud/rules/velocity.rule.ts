import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity.js';
import { Payment } from '../../payments/entities/payment.entity.js';
import { FRAUD_LIMITS, type FraudLimits } from '../fraud-limits.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

@Injectable()
export class VelocityRule extends FraudRule {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
    @Inject(FRAUD_LIMITS) private readonly limits: FraudLimits,
  ) {
    super();
  }

  protected async evaluate({
    customer,
    now,
  }: FraudCheckRequest): Promise<string | null> {
    const recentPayments = await this.payments.count({
      where: {
        customer: { id: customer.id },
        createdAt: MoreThanOrEqual(
          new Date(now.getTime() - this.limits.velocityWindowMs),
        ),
      },
    });
    if (recentPayments <= this.limits.velocityMaxPayments) {
      return null;
    }
    customer.isBlocked = true;
    customer.blockedUntil = new Date(
      now.getTime() + this.limits.velocityBlockMs,
    );
    await this.customers.save(customer);
    return `Too many payment attempts; account is blocked for ${this.limits.velocityBlockMs / 60_000} minutes`;
  }
}
