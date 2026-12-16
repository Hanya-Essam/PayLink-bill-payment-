import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { Customer } from '../../customers/entities/customer.entity.js';
import {
  LedgerEntryType,
  WalletLedgerEntry,
  WalletTopUpSource,
} from '../entities/wallet-ledger-entry.entity.js';
import { Wallet } from '../entities/wallet.entity.js';
import { WalletLedgerService } from './wallet-ledger.service.js';

interface FakeOptions {
  wallet?: { id: number } | null;
  existing?: Partial<WalletLedgerEntry> | null;
  available?: string;
  held?: string;
  actor?: { id: number } | null;
}

function setup(options: FakeOptions = {}) {
  const wallet = options.wallet === undefined ? { id: 10 } : options.wallet;
  const actor = options.actor === undefined ? { id: 1 } : options.actor;
  const setLock = vi.fn();

  const walletBuilder = {
    innerJoin: () => walletBuilder,
    where: () => walletBuilder,
    setLock: (mode: string) => {
      setLock(mode);
      return walletBuilder;
    },
    getOne: vi.fn().mockResolvedValue(wallet),
  };
  const sumBuilder = {
    innerJoin: () => sumBuilder,
    select: () => sumBuilder,
    addSelect: () => sumBuilder,
    where: () => sumBuilder,
    getRawOne: vi.fn().mockResolvedValue({
      available: options.available ?? '0',
      held: options.held ?? '0',
    }),
  };
  const entries = {
    findOne: vi.fn().mockResolvedValue(options.existing ?? null),
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => ({ id: 99, ...data })),
    createQueryBuilder: () => sumBuilder,
  };
  const customers = { findOneBy: vi.fn().mockResolvedValue(actor) };

  const manager = {
    getRepository: (entity: unknown) => {
      if (entity === Wallet) return { createQueryBuilder: () => walletBuilder };
      if (entity === WalletLedgerEntry) return entries;
      if (entity === Customer) return customers;
      throw new Error('unexpected repository');
    },
  };
  const dataSource = { transaction: vi.fn((work) => work(manager)) };
  const ledger = new WalletLedgerService(dataSource as never);
  return { ledger, entries, setLock };
}

describe('WalletLedgerService', () => {
  it('a top-up adds to the available balance', async () => {
    const { ledger, entries } = setup();

    const entry = await ledger.topUp(1, '100', WalletTopUpSource.SIMULATED_CARD, 'key-1');

    expect(entry).toMatchObject({
      type: LedgerEntryType.TOP_UP,
      amount: '100.00',
      availableDelta: '100.00',
      heldDelta: '0.00',
      source: WalletTopUpSource.SIMULATED_CARD,
    });
    expect(entries.save).toHaveBeenCalledOnce();
  });

  it('a hold moves money from available to held', async () => {
    const { ledger } = setup({ available: '500' });

    const entry = await ledger.hold(1, '355', 'PAY-1', 'hold-PAY-1');

    expect(entry).toMatchObject({ availableDelta: '-355.00', heldDelta: '355.00', reference: 'PAY-1' });
  });

  it('a release moves held money back to available (payment failed)', async () => {
    const { ledger } = setup({ held: '355' });

    const entry = await ledger.release(1, '355', 'PAY-1', 'release-PAY-1');

    expect(entry).toMatchObject({ availableDelta: '355.00', heldDelta: '-355.00' });
  });

  it('a capture takes the held money (payment completed)', async () => {
    const { ledger } = setup({ held: '355' });

    const entry = await ledger.capture(1, '355', 'PAY-1', 'capture-PAY-1');

    expect(entry).toMatchObject({ availableDelta: '0.00', heldDelta: '-355.00' });
  });

  it('a refund gives the money back to available', async () => {
    const { ledger } = setup();

    const entry = await ledger.refund(1, '355', 'PAY-1', 'refund-PAY-1');

    expect(entry).toMatchObject({ type: LedgerEntryType.REFUND, availableDelta: '355.00' });
  });

  it('hard case 4: the wallet row is locked so two payments cannot spend the same money', async () => {
    const { ledger, setLock } = setup({ available: '500' });

    await ledger.hold(1, '100', 'PAY-1', 'hold-PAY-1');

    expect(setLock).toHaveBeenCalledWith('pessimistic_write');
  });

  it('hard case 4: a hold bigger than the balance is refused, the balance never goes negative', async () => {
    const { ledger, entries } = setup({ available: '300' });

    await expect(ledger.hold(1, '355', 'PAY-2', 'hold-PAY-2')).rejects.toThrow(
      'Insufficient available balance',
    );
    expect(entries.save).not.toHaveBeenCalled();
  });

  it('cannot capture more than what is held', async () => {
    const { ledger } = setup({ held: '10' });

    await expect(ledger.capture(1, '355', 'PAY-1', 'capture-PAY-1')).rejects.toThrow(
      'Insufficient held balance',
    );
  });

  it('hard case 1: the same request sent twice returns the first entry, no second charge', async () => {
    const first = {
      id: 5,
      type: LedgerEntryType.TOP_UP,
      amount: '100.00',
      source: WalletTopUpSource.SIMULATED_CARD,
      reference: null,
      performedByCustomer: { id: 1 } as Customer,
    };
    const { ledger, entries } = setup({ existing: first });

    const entry = await ledger.topUp(1, '100', WalletTopUpSource.SIMULATED_CARD, 'key-1');

    expect(entry).toBe(first);
    expect(entries.save).not.toHaveBeenCalled();
  });

  it('the same key reused for a different operation is a conflict', async () => {
    const first = {
      type: LedgerEntryType.TOP_UP,
      amount: '50.00',
      source: WalletTopUpSource.SIMULATED_CARD,
      reference: null,
      performedByCustomer: { id: 1 } as Customer,
    };
    const { ledger } = setup({ existing: first });

    await expect(
      ledger.topUp(1, '100', WalletTopUpSource.SIMULATED_CARD, 'key-1'),
    ).rejects.toThrow(ConflictException);
  });

  it.each(['', '   ', 'x'.repeat(129)])('refuses a missing or too long idempotency key', async (key) => {
    const { ledger } = setup();

    await expect(ledger.topUp(1, '100', WalletTopUpSource.SIMULATED_CARD, key)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('refuses a zero amount', async () => {
    const { ledger } = setup();

    await expect(ledger.topUp(1, '0', WalletTopUpSource.SIMULATED_CARD, 'k')).rejects.toThrow(
      'Amount must be greater than zero',
    );
  });

  it('a customer without a wallet gets Wallet not found', async () => {
    const { ledger } = setup({ wallet: null });

    await expect(ledger.topUp(1, '100', WalletTopUpSource.SIMULATED_CARD, 'k')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('the person doing the operation must exist', async () => {
    const { ledger } = setup({ actor: null });

    await expect(ledger.topUp(1, '100', WalletTopUpSource.AGENT_CASH, 'k', 7)).rejects.toThrow(
      'Transaction actor not found',
    );
  });
});
