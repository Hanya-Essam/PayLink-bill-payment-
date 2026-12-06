import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Customer } from '../../customers/entities/customer.entity';
import { Wallet } from '../entities/wallet.entity';
import {
  LedgerEntryType,
  WalletLedgerEntry,
  WalletTopUpSource,
} from '../entities/wallet-ledger-entry.entity';
import {
  formatMinorUnits,
  parseDecimalToMinorUnits,
  parsePositiveAmount,
  sumWalletBalances,
} from '../utils/money.util';

interface RecordMovement {
  customerId: number;
  type: LedgerEntryType;
  amount: string;
  idempotencyKey: string;
  source?: WalletTopUpSource;
  reference?: string;
  actorCustomerId?: number;
}

@Injectable()
export class WalletLedgerService {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  topUp(
    customerId: number,
    amount: string,
    source: WalletTopUpSource,
    idempotencyKey: string,
    actorCustomerId = customerId,
  ): Promise<WalletLedgerEntry> {
    return this.recordMovement({
      customerId,
      type: LedgerEntryType.TOP_UP,
      amount,
      source,
      idempotencyKey,
      actorCustomerId,
    });
  }

  hold(
    customerId: number,
    amount: string,
    reference: string,
    idempotencyKey: string,
    actorCustomerId = customerId,
  ): Promise<WalletLedgerEntry> {
    return this.recordMovement({
      customerId,
      type: LedgerEntryType.HOLD,
      amount,
      reference,
      idempotencyKey,
      actorCustomerId,
    });
  }

  release(
    customerId: number,
    amount: string,
    reference: string,
    idempotencyKey: string,
    actorCustomerId = customerId,
  ): Promise<WalletLedgerEntry> {
    return this.recordMovement({
      customerId,
      type: LedgerEntryType.RELEASE,
      amount,
      reference,
      idempotencyKey,
      actorCustomerId,
    });
  }

  capture(
    customerId: number,
    amount: string,
    reference: string,
    idempotencyKey: string,
    actorCustomerId = customerId,
  ): Promise<WalletLedgerEntry> {
    return this.recordMovement({
      customerId,
      type: LedgerEntryType.CAPTURE,
      amount,
      reference,
      idempotencyKey,
      actorCustomerId,
    });
  }

  refund(
    customerId: number,
    amount: string,
    reference: string,
    idempotencyKey: string,
    actorCustomerId = customerId,
  ): Promise<WalletLedgerEntry> {
    return this.recordMovement({
      customerId,
      type: LedgerEntryType.REFUND,
      amount,
      reference,
      idempotencyKey,
      actorCustomerId,
    });
  }

  private async recordMovement({
    customerId,
    type,
    amount,
    idempotencyKey,
    source,
    reference,
    actorCustomerId,
  }: RecordMovement): Promise<WalletLedgerEntry> {
    const amountMinor = parsePositiveAmount(amount);
    const normalizedAmount = formatMinorUnits(amountMinor);
    const key = idempotencyKey?.trim();
    if (!key || key.length > 128) {
      throw new BadRequestException(
        'A valid Idempotency-Key header is required',
      );
    }

    const zero = formatMinorUnits(0n);
    let availableDeltaMinor = 0n;
    let heldDeltaMinor = 0n;

    switch (type) {
      case LedgerEntryType.TOP_UP:
      case LedgerEntryType.REFUND:
        availableDeltaMinor = amountMinor;
        break;
      case LedgerEntryType.HOLD:
        availableDeltaMinor = -amountMinor;
        heldDeltaMinor = amountMinor;
        break;
      case LedgerEntryType.RELEASE:
        availableDeltaMinor = amountMinor;
        heldDeltaMinor = -amountMinor;
        break;
      case LedgerEntryType.CAPTURE:
        heldDeltaMinor = -amountMinor;
        break;
    }

    const availableDelta = formatMinorUnits(availableDeltaMinor);
    const heldDelta = formatMinorUnits(heldDeltaMinor);

    return this.dataSource.transaction(async (manager) => {
      const wallet = await manager
        .getRepository(Wallet)
        .createQueryBuilder('wallet')
        .innerJoin('wallet.customer', 'customer')
        .where('customer.id = :customerId', { customerId })
        .setLock('pessimistic_write')
        .getOne();

      if (!wallet) {
        throw new NotFoundException('Wallet not found');
      }

      const entries = manager.getRepository(WalletLedgerEntry);
      const existing = await entries.findOne({
        where: { wallet: { id: wallet.id }, idempotencyKey: key },
        relations: { performedByCustomer: true },
      });

      if (existing) {
        const sameRequest =
          existing.type === type &&
          existing.amount === normalizedAmount &&
          existing.source === (source ?? null) &&
          existing.reference === (reference ?? null) &&
          existing.performedByCustomer.id === (actorCustomerId ?? customerId);
        if (!sameRequest) {
          throw new ConflictException(
            'Idempotency key was already used for a different wallet operation',
          );
        }
        return existing;
      }

      const balances = await sumWalletBalances(manager, wallet.id);
      const availableAfter =
        parseDecimalToMinorUnits(balances.availableBalance) +
        availableDeltaMinor;
      const heldAfter =
        parseDecimalToMinorUnits(balances.heldBalance) + heldDeltaMinor;

      if (availableAfter < 0n) {
        throw new BadRequestException('Insufficient available balance');
      }
      if (heldAfter < 0n) {
        throw new BadRequestException('Insufficient held balance');
      }

      const actor = await manager
        .getRepository(Customer)
        .findOneBy({ id: actorCustomerId ?? customerId });
      if (!actor) {
        throw new NotFoundException('Transaction actor not found');
      }

      const entry = entries.create({
        wallet,
        performedByCustomer: actor,
        type,
        amount: normalizedAmount,
        availableDelta,
        heldDelta: heldDelta || zero,
        source: source ?? null,
        idempotencyKey: key,
        reference: reference ?? null,
      });
      return entries.save(entry);
    });
  }
}
