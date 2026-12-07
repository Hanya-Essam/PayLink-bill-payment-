import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('reconciliation_records')
export class ReconciliationRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 128 })
  reference: string;

  @Column({ length: 128 })
  billerName: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  billAmount: string;

  @Column({ length: 16 })
  status: 'Completed' | 'Failed' | 'Unknown';

  @Column({ type: 'timestamp' })
  lastEventAt: Date;
}
