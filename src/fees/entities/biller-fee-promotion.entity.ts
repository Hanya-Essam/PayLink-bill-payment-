import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Biller } from '../../catalog/entities/biller.entity.js';

@Entity('biller_fee_promotions')
export class BillerFeePromotion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Biller, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'billerId' })
  biller: Biller;

  @Column({ type: 'date' })
  startDate: string;

  @Column({ type: 'date' })
  endDate: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
