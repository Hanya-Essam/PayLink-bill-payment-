import type { Customer } from '../../customers/entities/customer.entity.js';

export interface FraudCheckRequest {
  customer: Customer;
  billAmount: string;
  totalAmount: string;
  now: Date;
}

export type FraudDecision = { allowed: true } | { allowed: false; reason: string };