import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../entities/payment.entity.js';
import { PaymentResponseDto } from '../dtos/payment-response.dto.js';

@Injectable()
export class GetPaymentUsecase {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
  ) {}

  async execute(customerId: number, paymentId: number): Promise<PaymentResponseDto> {
    const payment = await this.payments.findOne({
      where: { id: paymentId },
      relations: { customer: true, agent: true, service: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.customer.id !== customerId) {
      throw new ForbiddenException('Payment belongs to another customer');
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
    };
  }
}
