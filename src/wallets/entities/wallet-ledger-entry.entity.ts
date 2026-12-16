import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Wallet } from './wallet.entity';

export enum LedgerEntryType {
  TOP_UP = 'top_up',
  HOLD = 'hold',
  RELEASE = 'release',
  CAPTURE = 'capture',
  REFUND = 'refund',
}

export enum WalletTopUpSource {
  SIMULATED_CARD = 'simulated_card',
  AGENT_CASH = 'agent_cash',
}

@Entity('wallet_ledger_entries')
@Index('UQ_wallet_ledger_wallet_idempotency', ['wallet', 'idempotencyKey'], {
  unique: true,
})
@Index('IDX_wallet_ledger_wallet_created', ['wallet', 'createdAt'])
export class WalletLedgerEntry {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Wallet, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'walletId' })
  wallet: Wallet;

  @ManyToOne(() => Customer, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'performedByCustomerId' })
  performedByCustomer: Customer;

  @Column({ type: 'enum', enum: LedgerEntryType })
  type: LedgerEntryType;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  amount: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  availableDelta: string;

  @Column({ type: 'numeric', precision: 14, scale: 2 })
  heldDelta: string;

  @Column({ type: 'varchar', length: 24, nullable: true })
  source: WalletTopUpSource | null;

  @Column({ type: 'varchar', length: 128 })
  idempotencyKey: string;

  @Column({ type: 'varchar', length: 128, nullable: true })
  reference: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
