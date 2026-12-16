import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentEvent } from '../../events/payment-events.js';
import { ReconciliationRecord } from '../entities/reconciliation-record.entity.js';

@Injectable()
export class RecordPaymentOutcomeUsecase {
  constructor(
    @InjectRepository(ReconciliationRecord)
    private readonly records: Repository<ReconciliationRecord>,
  ) {}

  async execute(event: PaymentEvent): Promise<void> {
    const occurredAt = new Date(event.occurredAt);
    const record =
      (await this.records.findOneBy({ reference: event.reference })) ??
      this.records.create({ reference: event.reference });

    if (record.lastEventAt && record.lastEventAt > occurredAt) {
      return;
    }

    record.billerName = event.billerName;
    record.billAmount = event.billAmount;
    record.status = event.status;
    record.lastEventAt = occurredAt;
    await this.records.save(record);
  }
}
