import { Injectable } from '@nestjs/common';
import { CreatePaymentDto } from './dtos/create-payment.dto.js';
import { PaymentCallbackDto } from './dtos/payment-callback.dto.js';
import { PaymentResponseDto } from './dtos/payment-response.dto.js';
import { InitiatePaymentUsecase } from './usecases/initiate-payment.usecase.js';
import { ResolvePaymentUsecase } from './usecases/resolve-payment.usecase.js';
import { GetPaymentUsecase } from './usecases/get-payment.usecase.js';
import { FindPaymentByReferenceUsecase } from './usecases/find-payment-by-reference.usecase.js';
import { PaymentWithHistoryDto } from './dtos/payment-with-history.dto.js';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly initiatePayment: InitiatePaymentUsecase,
    private readonly resolvePayment: ResolvePaymentUsecase,
    private readonly getPayment: GetPaymentUsecase,
    private readonly findPaymentByReference: FindPaymentByReferenceUsecase,
  ) {}

  initiate(
    customerId: number,
    body: CreatePaymentDto,
    idempotencyKey: string,
    agentId?: number,
  ): Promise<PaymentResponseDto> {
    return this.initiatePayment.execute(
      customerId,
      body,
      idempotencyKey,
      agentId,
    );
  }

  getById(customerId: number, paymentId: number): Promise<PaymentResponseDto> {
    return this.getPayment.execute(customerId, paymentId);
  }

  findByReference(reference: string): Promise<PaymentWithHistoryDto> {
    return this.findPaymentByReference.execute(reference);
  }

  callback(body: PaymentCallbackDto): Promise<PaymentResponseDto> {
    return this.resolvePayment.callback(body);
  }

  complete(paymentId: number): Promise<PaymentResponseDto> {
    return this.resolvePayment.complete(paymentId);
  }

  fail(paymentId: number, reason = 'Biller refused payment'): Promise<PaymentResponseDto> {
    return this.resolvePayment.fail(paymentId, reason);
  }

  unknown(paymentId: number): Promise<PaymentResponseDto> {
    return this.resolvePayment.unknown(paymentId);
  }
}
