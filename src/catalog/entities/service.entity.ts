import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Biller } from './biller.entity.js';
import { RequiredInputField } from '../interfaces/required-input-field.interface.js';

@Entity('services')
@Unique('UQ_services_biller_name', ['biller', 'name'])
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Biller, (biller) => biller.services, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'billerId' })
  biller: Biller;

  @Column()
  name: string;

  @Column({ type: 'jsonb' })
  requiredFields: RequiredInputField[];

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  minAmount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  maxAmount: string;

  @Column({ default: true })
  isActive: boolean;
}
