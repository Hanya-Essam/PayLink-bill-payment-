import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity.js';
import { Service } from '../../catalog/entities/service.entity.js';
import { PaymentStatusHistory } from './payment-status-history.entity.js';

export enum PaymentStatus {
  INITIATED = 'Initiated',
  FUNDS_HELD = 'FundsHeld',
  SENT_TO_BILLER = 'SentToBiller',
  COMPLETED = 'Completed',
  FAILED = 'Failed',
  UNKNOWN = 'Unknown',
  REJECTED = 'Rejected',
  REFUNDED = 'Refunded',
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 128 })
  reference: string;

  @Column({ unique: true, length: 128 })
  idempotencyKey: string;

  @ManyToOne(() => Customer, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @ManyToOne(() => Customer, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'agentId' })
  agent: Customer | null;

  @ManyToOne(() => Service, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'serviceId' })
  service: Service;

  @Column({ length: 128 })
  accountNumber: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  billReference: string | null;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  billAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  feeAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  totalAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2, default: '0.00' })
  commissionAmount: string;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.INITIATED })
  status: PaymentStatus;

  @Column({ type: 'text', nullable: true })
  failureReason: string | null;

  @Column({ default: 0 })
  retryCount: number;

  @Column({ type: 'timestamp', nullable: true })
  unknownAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  nextRetryAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => PaymentStatusHistory, (history) => history.payment)
  statusHistory: PaymentStatusHistory[];
}
