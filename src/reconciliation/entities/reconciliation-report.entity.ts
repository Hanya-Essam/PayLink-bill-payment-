import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type DifferenceIssue = 'STATUS_MISMATCH' | 'AMOUNT_MISMATCH' | 'MISSING_IN_PAYLINK' | 'MISSING_IN_SETTLEMENT';

export interface ReconciliationDifference {
  reference: string;
  issue: DifferenceIssue;
  paylinkStatus: string | null;
  billerStatus: string | null;
  paylinkAmount: string | null;
  billerAmount: string | null;
  note: string;
}

@Entity('reconciliation_reports')
export class ReconciliationReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 128 })
  billerName: string;

  @Column({ type: 'date' })
  settlementDate: string;

  @Column({ type: 'integer' })
  settlementRows: number;

  @Column({ type: 'integer' })
  matchedCount: number;

  @Column({ type: 'jsonb' })
  differences: ReconciliationDifference[];

  @CreateDateColumn()
  createdAt: Date;
}
