import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Service } from './service.entity.js';

export enum BillerProtocol {
  REST = 'REST',
  SOAP = 'SOAP',
  CALLBACK = 'CALLBACK',
  BATCH = 'BATCH',
}

@Entity('billers')
export class Biller {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'enum', enum: BillerProtocol })
  protocol: BillerProtocol;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Service, (service) => service.biller)
  services: Service[];
}
