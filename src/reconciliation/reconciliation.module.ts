import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReconciliationRecord } from './entities/reconciliation-record.entity.js';
import { ReconciliationReport } from './entities/reconciliation-report.entity.js';
import { ReconciliationController } from './reconciliation.controller.js';
import { ReconciliationService } from './reconciliation.service.js';
import { ReconciliationEventsSubscriber } from './services/reconciliation-events.subscriber.js';
import { RecordPaymentOutcomeUsecase } from './usecases/record-payment-outcome.usecase.js';
import { RunReconciliationUsecase } from './usecases/run-reconciliation.usecase.js';

@Module({
  imports: [TypeOrmModule.forFeature([ReconciliationRecord, ReconciliationReport])],
  controllers: [ReconciliationController],
  providers: [
    ReconciliationService,
    RunReconciliationUsecase,
    RecordPaymentOutcomeUsecase,
    ReconciliationEventsSubscriber,
  ],
  exports: [ReconciliationService],
})
export class ReconciliationModule {}
