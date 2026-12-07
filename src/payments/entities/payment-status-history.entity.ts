import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Payment } from './payment.entity.js';
import { PaymentStatus } from './payment-status.enum.js';

@Entity('payment_status_history')
export class PaymentStatusHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Payment, (payment) => payment.statusHistory, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'paymentId' })
  payment: Payment;

  @Column({ type: 'enum', enum: PaymentStatus, nullable: true })
  fromStatus: PaymentStatus | null;

  @Column({ type: 'enum', enum: PaymentStatus })
  toStatus: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @CreateDateColumn()
  changedAt: Date;
}