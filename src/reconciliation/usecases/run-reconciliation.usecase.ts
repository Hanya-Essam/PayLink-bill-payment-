import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, In, Repository } from 'typeorm';
import { ReconciliationRecord } from '../entities/reconciliation-record.entity.js';
import { ReconciliationDifference, ReconciliationReport } from '../entities/reconciliation-report.entity.js';
import { parseSettlementFile, SettlementRow } from '../utils/settlement-file.js';

const PAYLINK_STATUS_FOR: Record<SettlementRow['status'], ReconciliationRecord['status']> = {
  PAID: 'Completed',
  FAILED: 'Failed',
};

@Injectable()
export class RunReconciliationUsecase {
  constructor(
    @InjectRepository(ReconciliationRecord)
    private readonly records: Repository<ReconciliationRecord>,
    @InjectRepository(ReconciliationReport)
    private readonly reports: Repository<ReconciliationReport>,
  ) {}

  async execute(billerName: string, settlementDate: string, csv: string): Promise<ReconciliationReport> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(settlementDate)) {
      throw new BadRequestException('settlementDate must look like 2026-12-15');
    }
    const rows = parseSettlementFile(csv);
    const known = await this.loadRecords(billerName, settlementDate, rows);
    const byReference = new Map(known.map((record) => [record.reference, record]));

    const differences: ReconciliationDifference[] = [];
    let matchedCount = 0;
    for (const row of rows) {
      const difference = this.compare(row, byReference.get(row.reference));
      if (difference) {
        differences.push(difference);
      } else {
        matchedCount += 1;
      }
      byReference.delete(row.reference);
    }

    for (const record of byReference.values()) {
      if (record.status === 'Completed') {
        differences.push({
          reference: record.reference,
          issue: 'MISSING_IN_SETTLEMENT',
          paylinkStatus: record.status,
          billerStatus: null,
          paylinkAmount: record.billAmount,
          billerAmount: null,
          note: 'PayLink completed this payment but the biller did not list it',
        });
      }
    }

    return this.reports.save(
      this.reports.create({
        billerName,
        settlementDate,
        settlementRows: rows.length,
        matchedCount,
        differences,
      }),
    );
  }

  private async loadRecords(
    billerName: string,
    settlementDate: string,
    rows: SettlementRow[],
  ): Promise<ReconciliationRecord[]> {
    const dayStart = new Date(`${settlementDate}T00:00:00.000Z`);
    const dayEnd = new Date(`${settlementDate}T23:59:59.999Z`);
    const found = await this.records.find({
      where: [
        { reference: In(rows.map((row) => row.reference)) },
        { status: 'Completed', lastEventAt: Between(dayStart, dayEnd) },
      ],
    });
    return found.filter(
      (record) =>
        rows.some((row) => row.reference === record.reference) ||
        record.billerName.toLowerCase() === billerName.toLowerCase(),
    );
  }

  private compare(row: SettlementRow, record: ReconciliationRecord | undefined): ReconciliationDifference | null {
    if (!record) {
      return {
        reference: row.reference,
        issue: 'MISSING_IN_PAYLINK',
        paylinkStatus: null,
        billerStatus: row.status,
        paylinkAmount: null,
        billerAmount: row.amount,
        note: 'The biller lists a payment PayLink does not know',
      };
    }
    if (PAYLINK_STATUS_FOR[row.status] !== record.status) {
      return {
        reference: row.reference,
        issue: 'STATUS_MISMATCH',
        paylinkStatus: record.status,
        billerStatus: row.status,
        paylinkAmount: record.billAmount,
        billerAmount: row.amount,
        note: `The biller says ${row.status} but PayLink has ${record.status}; support must review`,
      };
    }
    if (row.amount !== record.billAmount) {
      return {
        reference: row.reference,
        issue: 'AMOUNT_MISMATCH',
        paylinkStatus: record.status,
        billerStatus: row.status,
        paylinkAmount: record.billAmount,
        billerAmount: row.amount,
        note: 'Same payment, different amount',
      };
    }
    return null;
  }
}
