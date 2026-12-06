import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Service } from '../../catalog/entities/service.entity.js';

export enum FeeCalculationType {
  FIXED = 'fixed',
  PERCENTAGE_MINIMUM = 'percentage_minimum',
  THRESHOLD = 'threshold',
}

@Entity('fee_configurations')
export class FeeConfiguration {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Service, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'serviceId' })
  service: Service;

  @Column({ type: 'enum', enum: FeeCalculationType })
  calculationType: FeeCalculationType;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  fixedAmount: string | null;

  @Column({ type: 'integer', nullable: true })
  percentageBasisPoints: number | null;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  minimumFee: string | null;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  thresholdAmount: string | null;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  feeAtOrBelowThreshold: string | null;

  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  feeAboveThreshold: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
