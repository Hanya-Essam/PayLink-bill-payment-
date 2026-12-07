import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity.js';
import type { FraudCheckRequest } from '../interfaces/fraud-check.interface.js';
import { FraudRule } from './fraud-rule.js';

@Injectable()
export class BlockedAccountRule extends FraudRule {
  constructor(
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
  ) {
    super();
  }

  protected async evaluate({ customer, now }: FraudCheckRequest): Promise<string | null> {
    if (!customer.isBlocked) {
      return null;
    }
    if (!customer.blockedUntil) {
      return 'Customer account is blocked by support';
    }
    if (customer.blockedUntil > now) {
      return 'Customer account is temporarily blocked';
    }
    customer.isBlocked = false;
    customer.blockedUntil = null;
    await this.customers.save(customer);
    return null;
  }
}
