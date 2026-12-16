import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReconciliationReport } from './entities/reconciliation-report.entity.js';
import { RunReconciliationUsecase } from './usecases/run-reconciliation.usecase.js';

@Injectable()
export class ReconciliationService {
  constructor(
    private readonly runReconciliation: RunReconciliationUsecase,
    @InjectRepository(ReconciliationReport)
    private readonly reports: Repository<ReconciliationReport>,
  ) {}

  run(billerName: string, settlementDate: string, csv: string): Promise<ReconciliationReport> {
    return this.runReconciliation.execute(billerName, settlementDate, csv);
  }

  listReports(): Promise<ReconciliationReport[]> {
    return this.reports.find({ order: { createdAt: 'DESC', id: 'DESC' }, take: 50 });
  }

  async getReport(id: number): Promise<ReconciliationReport> {
    const report = await this.reports.findOneBy({ id });
    if (!report) {
      throw new NotFoundException('Reconciliation report not found');
    }
    return report;
  }
}
