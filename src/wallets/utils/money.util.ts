import { BadRequestException } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { WalletLedgerEntry } from '../entities/wallet-ledger-entry.entity';

const DECIMAL_AMOUNT = /^(-?)(0|[1-9]\d{0,11})(?:\.(\d{1,2}))?$/;

export function parseDecimalToMinorUnits(value: string): bigint {
  const match = DECIMAL_AMOUNT.exec(value);
  if (!match) {
    throw new BadRequestException('Amount must be a decimal with at most 2 places');
  }

  const [, sign, whole, fraction = ''] = match;
  const absolute = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  return sign === '-' ? -absolute : absolute;
}

export function parsePositiveAmount(value: string): bigint {
  const amount = parseDecimalToMinorUnits(value);
  if (amount <= 0n) {
    throw new BadRequestException('Amount must be greater than zero');
  }
  return amount;
}

export function formatMinorUnits(amount: bigint): string {
  const sign = amount < 0n ? '-' : '';
  const absolute = amount < 0n ? -amount : amount;
  const whole = absolute / 100n;
  const fraction = (absolute % 100n).toString().padStart(2, '0');
  return `${sign}${whole}.${fraction}`;
}

export async function sumWalletBalances(
  manager: EntityManager,
  walletId: number,
): Promise<{ availableBalance: string; heldBalance: string }> {
  const totals = await manager
    .getRepository(WalletLedgerEntry)
    .createQueryBuilder('entry')
    .innerJoin('entry.wallet', 'wallet')
    .select('COALESCE(SUM(entry.availableDelta), 0)', 'available')
    .addSelect('COALESCE(SUM(entry.heldDelta), 0)', 'held')
    .where('wallet.id = :walletId', { walletId })
    .getRawOne<{ available: string; held: string }>();

  return {
    availableBalance: formatMinorUnits(
      parseDecimalToMinorUnits(totals?.available ?? '0'),
    ),
    heldBalance: formatMinorUnits(
      parseDecimalToMinorUnits(totals?.held ?? '0'),
    ),
  };
}
