import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity.js';
import { Payment } from '../../payments/entities/payment.entity.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

const WINDOW_MS = 60_000;
const MAX_PAYMENTS_IN_WINDOW = 5;
const BLOCK_MS = 10 * 60_000;

@Injectable()
export class VelocityRule extends FraudRule {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {
    super();
  }

  protected async evaluate({ customer, now }: FraudCheckRequest): Promise<string | null> {
    const recentPayments = await this.payments.count({
      where: {
        customer: { id: customer.id },
        createdAt: MoreThanOrEqual(new Date(now.getTime() - WINDOW_MS)),
      },
    });
    if (recentPayments <= MAX_PAYMENTS_IN_WINDOW) {
      return null;
    }
    customer.isBlocked = true;
    customer.blockedUntil = new Date(now.getTime() + BLOCK_MS);
    await this.customers.save(customer);
    return 'Too many payment attempts; account is blocked for 10 minutes';
  }
}