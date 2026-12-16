import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentAuditLog } from '../entities/audit-log.entity.js';

@Injectable()
export class PaymentAuditService {
  constructor(
    @InjectRepository(PaymentAuditLog)
    private readonly auditLogs: Repository<PaymentAuditLog>,
  ) {}

  record(
    action: string,
    details: string,
    paymentId: number | null = null,
    actorCustomerId: number | null = null,
  ): Promise<PaymentAuditLog> {
    return this.auditLogs.save(
      this.auditLogs.create({
        action,
        details,
        paymentId,
        actorCustomerId,
      }),
    );
  }
}
