import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentWithHistoryDto } from '../dtos/payment-with-history.dto.js';
import { Payment } from '../entities/payment.entity.js';

@Injectable()
export class FindPaymentByReferenceUsecase {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
  ) {}

  async execute(reference: string): Promise<PaymentWithHistoryDto> {
    const payment = await this.payments.findOne({
      where: { reference: reference.trim() },
      relations: { customer: true, agent: true, service: true, statusHistory: true },
      order: { statusHistory: { changedAt: 'ASC', id: 'ASC' } },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return {
      id: payment.id,
      reference: payment.reference,
      idempotencyKey: payment.idempotencyKey,
      customerId: payment.customer.id,
      agentId: payment.agent?.id ?? null,
      serviceId: payment.service.id,
      accountNumber: payment.accountNumber,
      billReference: payment.billReference,
      billAmount: payment.billAmount,
      feeAmount: payment.feeAmount,
      totalAmount: payment.totalAmount,
      commissionAmount: payment.commissionAmount,
      status: payment.status,
      failureReason: payment.failureReason,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
      retryCount: payment.retryCount,
      unknownAt: payment.unknownAt,
      nextRetryAt: payment.nextRetryAt,
      history: payment.statusHistory.map((entry) => ({
        fromStatus: entry.fromStatus,
        toStatus: entry.toStatus,
        reason: entry.reason,
        changedAt: entry.changedAt,
      })),
    };
  }
}
