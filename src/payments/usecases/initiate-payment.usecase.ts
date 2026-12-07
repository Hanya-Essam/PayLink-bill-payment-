import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';
import { Customer } from '../../customers/entities/customer.entity.js';
import { Service } from '../../catalog/entities/service.entity.js';
import { FeesService } from '../../fees/fees.service.js';
import { WalletLedgerService } from '../../wallets/services/wallet-ledger.service.js';
import { parseDecimalToMinorUnits } from '../../wallets/utils/money.util.js';
import { CreatePaymentDto } from '../dtos/create-payment.dto.js';
import { PaymentResponseDto } from '../dtos/payment-response.dto.js';
import { Payment, PaymentStatus } from '../entities/payment.entity.js';
import { PaymentStatusHistory } from '../entities/payment-status-history.entity.js';
import { BillerIntegrationService } from '../../biller-integration/biller-integration.service.js';
import { ResolvePaymentUsecase } from './resolve-payment.usecase.js';
import { PaymentStateFactory } from '../state/payment-state.js';
@Injectable()
export class InitiatePaymentUsecase {
  constructor(
    @InjectRepository(Payment)
    private readonly payments: Repository<Payment>,
    @InjectRepository(PaymentStatusHistory)
    private readonly history: Repository<PaymentStatusHistory>,
    @InjectRepository(Customer)
    private readonly customers: Repository<Customer>,
    @InjectRepository(Service)
    private readonly services: Repository<Service>,
    private readonly fees: FeesService,
    private readonly ledger: WalletLedgerService,
    private readonly billers: BillerIntegrationService,
    private readonly resolvePayment: ResolvePaymentUsecase,
  ) {}
  async execute(
    customerId: number,
    body: CreatePaymentDto,
    idempotencyKey: string,
    agentId?: number,
  ): Promise<PaymentResponseDto> {
    const key = idempotencyKey?.trim();
    if (!key || key.length > 128) {
      throw new BadRequestException(
        'A valid Idempotency-Key header is required',
      );
    }

    const existing = await this.payments.findOne({
      where: { idempotencyKey: key },
      relations: { customer: true, agent: true, service: true },
    });
    if (existing) {
      if (
        existing.customer.id !== customerId ||
        existing.service.id !== body.serviceId ||
        existing.accountNumber !== body.accountNumber ||
        parseDecimalToMinorUnits(existing.billAmount) !==
          parseDecimalToMinorUnits(body.amount)
      ) {
        throw new ConflictException(
          'Idempotency key was already used for a different payment',
        );
      }
      return this.toResponse(existing);
    }

    const customer = await this.customers.findOneBy({ id: customerId });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    const service = await this.services.findOne({
      where: { id: body.serviceId },
      relations: { biller: true },
    });
    if (!service || !service.isActive || !service.biller.isActive) {
      throw new NotFoundException('Active biller service not found');
    }

    const quote = await this.fees.calculateQuote(body.serviceId, body.amount);
    const payment = this.payments.create({
      reference: `PAY-${randomUUID()}`,
      idempotencyKey: key,
      customer,
      agent: agentId ? await this.getAgent(agentId) : null,
      service,
      accountNumber: body.accountNumber,
      billReference: body.billReference ?? null,
      billAmount: quote.amount,
      feeAmount: quote.serviceFee,
      totalAmount: quote.totalAmount,
      commissionAmount: '0.00',
      status: PaymentStatus.INITIATED,
      failureReason: null,
    });

    await this.payments.save(payment);
    await this.recordTransition(payment, null, PaymentStatus.INITIATED, 'Payment initiated');

    const rejection = await this.getRejectionReason(customer, payment);
    if (rejection) {
      return this.reject(payment, rejection);
    }

    try {
      await this.ledger.hold(
        customer.id,
        payment.totalAmount,
        payment.reference,
        key,
        agentId ?? customer.id,
      );
    } catch (error) {
      if (
        error instanceof BadRequestException &&
        error.message.includes('Insufficient')
      ) {
        return this.reject(payment, 'Insufficient available balance');
      }
      throw error;
    }

    payment.status = PaymentStateFactory.from(payment.status).moveTo(PaymentStatus.FUNDS_HELD).status;
    await this.payments.save(payment);
    await this.recordTransition(
      payment,
      PaymentStatus.INITIATED,
      PaymentStatus.FUNDS_HELD,
      'Required funds held',
    );

    payment.status = PaymentStateFactory.from(payment.status).moveTo(PaymentStatus.SENT_TO_BILLER).status;
    await this.payments.save(payment);
    await this.recordTransition(
      payment,
      PaymentStatus.FUNDS_HELD,
      PaymentStatus.SENT_TO_BILLER,
      'Payment sent to biller',
    );
    
    const outcome = await this.billers.payAccount(
      service.biller.name,
      payment.reference,
      payment.accountNumber,
      payment.billAmount,
    );
    switch (outcome.result) {
      case 'CONFIRMED':
        return this.resolvePayment.complete(payment.id);
      case 'REFUSED':
        return this.resolvePayment.fail(payment.id, outcome.reason);
      case 'TIMEOUT':
        return this.resolvePayment.unknown(payment.id);
      case 'ACCEPTED':
        return this.toResponse(payment);
    }
  }

  private async getAgent(agentId: number): Promise<Customer> {
    const agent = await this.customers.findOneBy({ id: agentId });
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }
    return agent;
  }

  private async getRejectionReason(
    customer: Customer,
    payment: Payment,
  ): Promise<string | null> {
    const amountMinor = parseDecimalToMinorUnits(payment.billAmount);
    if (amountMinor < 500n) {
      return 'Payment amount must be at least 5.00 EGP';
    }
    if (amountMinor > 1_000_000n) {
      return 'Payment amount must not exceed 10,000.00 EGP';
    }
    if (customer.isBlocked) {
      if (customer.blockedUntil && customer.blockedUntil > new Date()) {
        return 'Customer account is temporarily blocked';
      }
      customer.isBlocked = false;
      customer.blockedUntil = null;
      await this.customers.save(customer);
    }

    const totalToday = await this.payments
      .createQueryBuilder('payment')
      .select('COALESCE(SUM(payment.totalAmount), 0)', 'total')
      .where('payment.customerId = :customerId', { customerId: customer.id })
      .andWhere('payment.createdAt >= :start', {
        start: new Date(new Date().setHours(0, 0, 0, 0)),
      })
      .andWhere('payment.status IN (:...statuses)', {
        statuses: [
          PaymentStatus.FUNDS_HELD,
          PaymentStatus.SENT_TO_BILLER,
          PaymentStatus.COMPLETED,
          PaymentStatus.UNKNOWN,
        ],
      })
      .getRawOne<{ total: string }>();
    const usedMinor = parseDecimalToMinorUnits(totalToday?.total ?? '0');
    const requestedMinor = parseDecimalToMinorUnits(payment.totalAmount);
    const dailyLimitMinor = customer.isVerified ? 3_000_000n : 500_000n;
    if (usedMinor + requestedMinor > dailyLimitMinor) {
      return 'Payment would exceed the applicable daily limit';
    }

    const recentAttempts = await this.payments.count({
      where: {
        customer: { id: customer.id },
        createdAt: MoreThanOrEqual(new Date(Date.now() - 60_000)),
      },
    });
    if (recentAttempts > 5) {
      customer.isBlocked = true;
      customer.blockedUntil = new Date(Date.now() + 10 * 60_000);
      await this.customers.save(customer);
      return 'Too many payment attempts; account is blocked for 10 minutes';
    }
    return null;
  }

  private async reject(payment: Payment, reason: string): Promise<PaymentResponseDto> {
   payment.status = PaymentStateFactory.from(payment.status).moveTo(PaymentStatus.REJECTED).status;
    payment.failureReason = reason;
    await this.payments.save(payment);
    await this.recordTransition(
      payment,
      PaymentStatus.INITIATED,
      PaymentStatus.REJECTED,
      reason,
    );
    return this.toResponse(payment);
  }

  private async recordTransition(
    payment: Payment,
    fromStatus: PaymentStatus | null,
    toStatus: PaymentStatus,
    reason: string,
  ): Promise<void> {
    await this.history.save(
      this.history.create({
        payment,
        fromStatus,
        toStatus,
        reason,
      }),
    );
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
