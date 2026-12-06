import {
  LedgerEntryType,
  WalletTopUpSource,
} from '../entities/wallet-ledger-entry.entity';

export class WalletLedgerEntryResponseDto {
  id: number;
  performedByCustomerId: number;
  type: LedgerEntryType;
  amount: string;
  availableDelta: string;
  heldDelta: string;
  source: WalletTopUpSource | null;
  reference: string | null;
  createdAt: Date;
}
