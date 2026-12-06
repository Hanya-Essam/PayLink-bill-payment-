import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentLifecyclePublisher } from '../../notifications/services/payment-notification-publisher.js';
import { WalletLedgerService } from '../../wallets/services/wallet-ledger.service.js';
import { WalletTopUpSource } from '../../wallets/entities/wallet-ledger-entry.entity.js';
import { formatMinorUnits, parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import { PaymentCallbackDto } from '../dtos/payment-callback.dto.js';
import { PaymentResponseDto } from '../dtos/payment-response.dto.js';
import { Payment, PaymentStatus } from '../entities/payment.entity.js';
import { PaymentStatusHistory } from '../entities/payment-status-history.entity.js';
import { PaymentAuditService } from '../services/payment-audit.service.js';

@Injectable()
export class ResolvePaymentUsecase {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @InjectRepository(PaymentStatusHistory)
    private readonly history: Repository<PaymentStatusHistory>,
    private readonly ledger: WalletLedgerService,
    private readonly publisher: PaymentLifecyclePublisher,
    private readonly audit: PaymentAuditService,
  ) {}

  async complete(paymentId: number): Promise<PaymentResponseDto> {
    return this.transitionToCompleted(await this.find(paymentId));
  }

  async fail(paymentId: number, reason: string): Promise<PaymentResponseDto> {
    const payment = await this.find(paymentId);
    return this.transitionToFailed(payment, reason);
  }

  async unknown(paymentId: number): Promise<PaymentResponseDto> {
    const payment = await this.find(paymentId);
    if (
      payment.status === PaymentStatus.SENT_TO_BILLER ||
      payment.status === PaymentStatus.FUNDS_HELD
    ) {
      const now = new Date();
      payment.unknownAt = now;
      payment.nextRetryAt = new Date(now.getTime() + 60_000);
      payment.retryCount = 0;
      await this.transition(payment, PaymentStatus.UNKNOWN, 'Biller response timed out');
      await this.audit.record(
        'PAYMENT_STATUS_UNKNOWN',
        'Biller response timed out; funds remain held.',
        payment.id,
        payment.customer.id,
      );
      this.publishUnknown(payment);
    }
    return this.toResponse(payment);
  }

  async callback(body: PaymentCallbackDto): Promise<PaymentResponseDto> {
    if (!body.paymentId && !body.reference) {
      throw new BadRequestException('paymentId or reference is required');
    }
    const payment = await this.payments.findOne({
      where: body.paymentId ? { id: body.paymentId } : { reference: body.reference },
      relations: { customer: true, agent: true, service: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    const duplicate =
      (['COMPLETED', 'SUCCESS'].includes(body.result) &&
        payment.status === PaymentStatus.COMPLETED) ||
      (['FAILED', 'FAILURE'].includes(body.result) &&
        (payment.status === PaymentStatus.FAILED ||
          payment.status === PaymentStatus.REFUNDED));
    if (duplicate) {
      await this.audit.record(
        'PAYMENT_DUPLICATE_CALLBACK_IGNORED',
        `Duplicate biller callback ignored for payment ${payment.reference}.`,
        payment.id,
        null,
      );
      return this.toResponse(payment);
    }
    if (['COMPLETED', 'SUCCESS'].includes(body.result)) {
      return this.transitionToCompleted(payment);
    }
    return this.transitionToFailed(payment, 'Biller reported payment failure');
  }

  private async transitionToCompleted(payment: Payment): Promise<PaymentResponseDto> {
    if (
      payment.status === PaymentStatus.COMPLETED ||
      payment.status === PaymentStatus.REJECTED ||
      payment.status === PaymentStatus.REFUNDED
    ) {
      return this.toResponse(payment);
    }
    if (
      payment.status !== PaymentStatus.SENT_TO_BILLER &&
      payment.status !== PaymentStatus.UNKNOWN &&
      payment.status !== PaymentStatus.FUNDS_HELD
    ) {
      return this.toResponse(payment);
    }

    await this.ledger.capture(
      payment.customer.id,
      payment.totalAmount,
      payment.reference,
      `${payment.idempotencyKey}-capture`,
      payment.agent?.id ?? payment.customer.id,
    );

    if (payment.agent) {
      const commissionMinor =
        (parseDecimalToMinorUnits(payment.feeAmount) * 40n) / 100n;
      payment.commissionAmount = formatMinorUnits(commissionMinor);
      if (commissionMinor > 0n) {
        await this.ledger.topUp(
          payment.agent.id,
          payment.commissionAmount,
          WalletTopUpSource.AGENT_CASH,
          `${payment.idempotencyKey}-commission`,
          payment.agent.id,
        );
      }
    }

    await this.transition(payment, PaymentStatus.COMPLETED, 'Biller confirmed payment');
    await this.audit.record(
      'PAYMENT_COMPLETED',
      `Payment ${payment.reference} completed and held funds captured.`,
      payment.id,
      payment.agent?.id ?? payment.customer.id,
    );
    this.publisher.paymentCompleted({
      customerId: payment.customer.id,
      paymentId: payment.id,
      phoneNumber: payment.customer.phoneNumber,
      emailAddress: payment.customer.email,
      message: `Payment ${payment.reference} completed.`,
    });
    return this.toResponse(payment);
  }

  private async transitionToFailed(
    payment: Payment,
    reason: string,
  ): Promise<PaymentResponseDto> {
    if (
      payment.status === PaymentStatus.FAILED ||
      payment.status === PaymentStatus.REFUNDED ||
      payment.status === PaymentStatus.COMPLETED ||
      payment.status === PaymentStatus.REJECTED
    ) {
      return this.toResponse(payment);
    }
    if (
      payment.status !== PaymentStatus.SENT_TO_BILLER &&
      payment.status !== PaymentStatus.UNKNOWN &&
      payment.status !== PaymentStatus.FUNDS_HELD
    ) {
      return this.toResponse(payment);
    }

    await this.ledger.release(
      payment.customer.id,
      payment.totalAmount,
      payment.reference,
      `${payment.idempotencyKey}-release`,
      payment.agent?.id ?? payment.customer.id,
    );
    payment.failureReason = reason;
    await this.transition(payment, PaymentStatus.FAILED, reason);
    await this.transition(payment, PaymentStatus.REFUNDED, 'Held funds released');
    await this.audit.record(
      'PAYMENT_FAILED_AND_REFUNDED',
      `Payment ${payment.reference} failed and held funds were released.`,
      payment.id,
      payment.agent?.id ?? payment.customer.id,
    );
    this.publisher.paymentFailed({
      customerId: payment.customer.id,
      paymentId: payment.id,
      phoneNumber: payment.customer.phoneNumber,
      emailAddress: payment.customer.email,
      message: `Payment ${payment.reference} failed. Held funds were released.`,
    });
    return this.toResponse(payment);
  }

  private async find(paymentId: number): Promise<Payment> {
    const payment = await this.payments.findOne({
      where: { id: paymentId },
      relations: { customer: true, agent: true, service: true },
    });
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    return payment;
  }

  private async transition(
    payment: Payment,
    status: PaymentStatus,
    reason: string,
  ): Promise<void> {
    const fromStatus = payment.status;
    payment.status = status;
    await this.payments.save(payment);
    await this.history.save(
      this.history.create({
        payment,
        fromStatus,
        toStatus: status,
        reason,
      }),
    );
  }

  private publishUnknown(payment: Payment): void {
    this.publisher.paymentUnknown({
      customerId: payment.customer.id,
      paymentId: payment.id,
      phoneNumber: payment.customer.phoneNumber,
      emailAddress: payment.customer.email,
      message: `Payment ${payment.reference} is still being processed.`,
    });
  }

  private toResponse(payment: Payment): PaymentResponseDto {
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
