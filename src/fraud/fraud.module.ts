import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '../customers/entities/customer.entity.js';
import { Payment } from '../payments/entities/payment.entity.js';
import { FraudService } from './fraud.service.js';
import { AmountRangeRule } from './rules/amount-range.rule.js';
import { BlockedAccountRule } from './rules/blocked-account.rule.js';
import { DailyLimitRule } from './rules/daily-limit.rule.js';
import { VelocityRule } from './rules/velocity.rule.js';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, Customer])],
  providers: [FraudService, AmountRangeRule, BlockedAccountRule, DailyLimitRule, VelocityRule],
  exports: [FraudService],
})
export class FraudModule {}