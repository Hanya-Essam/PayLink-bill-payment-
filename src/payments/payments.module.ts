import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Payment } from './entities/payment.entity.js';
import { PaymentStatusHistory } from './entities/payment-status-history.entity.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { InitiatePaymentUsecase } from './usecases/initiate-payment.usecase.js';
import { ResolvePaymentUsecase } from './usecases/resolve-payment.usecase.js';
import { GetPaymentUsecase } from './usecases/get-payment.usecase.js';
import { FindPaymentByReferenceUsecase } from './usecases/find-payment-by-reference.usecase.js';
import { WalletsModule } from '../wallets/wallets.module.js';
import { FeesModule } from '../fees/fees.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Service } from '../catalog/entities/service.entity.js';
import { PaymentAuditLog } from './entities/audit-log.entity.js';
import { PaymentRetryService } from './services/payment-retry.service.js';
import { PaymentAuditService } from './services/payment-audit.service.js';
import { PaymentEventsPublisher } from './services/payment-events.publisher.js';
import { BillerIntegrationModule } from '../biller-integration/biller-integration.module.js';
import { CommandInvoker } from './commands/command-invoker.js';
import { FraudModule } from '../fraud/fraud.module.js';
@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([
      Payment,
      PaymentStatusHistory,
      PaymentAuditLog,
      Customer,
      Service,
    ]),
    WalletsModule,
    FeesModule,
    CatalogModule,
    BillerIntegrationModule,
    FraudModule,
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    InitiatePaymentUsecase,
    ResolvePaymentUsecase,
    GetPaymentUsecase,
    FindPaymentByReferenceUsecase,
    PaymentRetryService,
    PaymentAuditService,
    PaymentEventsPublisher,
    CommandInvoker,
  ],
  exports: [PaymentsService],
})
export class PaymentsModule {}
