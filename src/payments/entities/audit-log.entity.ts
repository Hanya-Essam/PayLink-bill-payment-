import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('payment_audit_logs')
export class PaymentAuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 128 })
  action: string;

  @Column({ type: 'integer', nullable: true })
  paymentId: number | null;

  @Column({ type: 'integer', nullable: true })
  actorCustomerId: number | null;

  @Column({ type: 'text' })
  details: string;

  @CreateDateColumn()
  createdAt: Date;
}
