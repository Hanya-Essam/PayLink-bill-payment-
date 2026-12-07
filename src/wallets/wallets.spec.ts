import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { WalletTopUpSource } from './entities/wallet-ledger-entry.entity.js';
import { GetWalletBalanceUsecase } from './usecases/get-wallet-balance.usecase.js';
import { GetWalletHistoryUsecase } from './usecases/get-wallet-history.usecase.js';
import { TopUpWalletUsecase } from './usecases/top-up-wallet.usecase.js';
import { WalletsController } from './wallets.controller.js';
import { WalletsService } from './wallets.service.js';

const CREATED = new Date('2026-12-01T10:00:00Z');
const entry = {
  id: 3,
  performedByCustomer: { id: 1 },
  type: 'top_up',
  amount: '100.00',
  availableDelta: '100.00',
  heldDelta: '0.00',
  source: WalletTopUpSource.SIMULATED_CARD,
  reference: null,
  createdAt: CREATED,
};
const entryResponse = {
  id: 3,
  performedByCustomerId: 1,
  type: 'top_up',
  amount: '100.00',
  availableDelta: '100.00',
  heldDelta: '0.00',
  source: WalletTopUpSource.SIMULATED_CARD,
  reference: null,
  createdAt: CREATED,
};

describe('GetWalletBalanceUsecase', () => {
  it('returns the wallet with its balances', async () => {
    const builder = {
      innerJoin: () => builder,
      select: () => builder,
      addSelect: () => builder,
      where: () => builder,
      getRawOne: vi.fn().mockResolvedValue({ available: '80', held: '20' }),
    };
    const wallets = { findOne: vi.fn().mockResolvedValue({ id: 10, currency: 'EGP', createdAt: CREATED }) };
    const dataSource = { manager: { getRepository: () => ({ createQueryBuilder: () => builder }) } };

    const result = await new GetWalletBalanceUsecase(wallets as never, dataSource as never).execute(1);

    expect(result).toEqual({
      id: 10,
      currency: 'EGP',
      availableBalance: '80.00',
      heldBalance: '20.00',
      createdAt: CREATED,
    });
  });

  it('no wallet -> Wallet not found', async () => {
    const wallets = { findOne: vi.fn().mockResolvedValue(null) };

    await expect(
      new GetWalletBalanceUsecase(wallets as never, {} as never).execute(1),
    ).rejects.toThrow(NotFoundException);
  });
});

describe('GetWalletHistoryUsecase', () => {
  it('returns the newest entries first, one page at a time', async () => {
    const wallets = { findOne: vi.fn().mockResolvedValue({ id: 10 }) };
    const entries = { find: vi.fn().mockResolvedValue([entry]) };

    const result = await new GetWalletHistoryUsecase(wallets as never, entries as never).execute(1, 20, 40);

    expect(result).toEqual([entryResponse]);
    expect(entries.find).toHaveBeenCalledWith(
      expect.objectContaining({ order: { createdAt: 'DESC', id: 'DESC' }, take: 20, skip: 40 }),
    );
  });

  it.each([
    [0, 0],
    [101, 0],
    [20, -1],
  ])('refuses limit %i and offset %i', async (limit, offset) => {
    await expect(
      new GetWalletHistoryUsecase({} as never, {} as never).execute(1, limit, offset),
    ).rejects.toThrow(BadRequestException);
  });

  it('no wallet -> Wallet not found', async () => {
    const wallets = { findOne: vi.fn().mockResolvedValue(null) };

    await expect(
      new GetWalletHistoryUsecase(wallets as never, {} as never).execute(1, 20, 0),
    ).rejects.toThrow(NotFoundException);
  });
});

describe('TopUpWalletUsecase', () => {
  it('records the top-up in the ledger and returns it', async () => {
    const ledger = { topUp: vi.fn().mockResolvedValue(entry) };

    const result = await new TopUpWalletUsecase(ledger as never).execute(
      1,
      { amount: '100' },
      WalletTopUpSource.SIMULATED_CARD,
      'key-1',
      1,
    );

    expect(ledger.topUp).toHaveBeenCalledWith(1, '100', WalletTopUpSource.SIMULATED_CARD, 'key-1', 1);
    expect(result).toEqual(entryResponse);
  });
});

describe('WalletsService and WalletsController', () => {
  function setup() {
    const balance = { execute: vi.fn().mockResolvedValue('balance') };
    const history = { execute: vi.fn().mockResolvedValue('history') };
    const topUp = { execute: vi.fn().mockResolvedValue('entry') };
    const service = new WalletsService(balance as never, history as never, topUp as never);
    const controller = new WalletsController(service);
    return { controller, balance, history, topUp };
  }
  const asCustomer = (id: unknown) => ({ currentCustomer: { user: { _id: id } } }) as never;

  it('GET /wallets/me returns my balance', async () => {
    const { controller, balance } = setup();

    expect(await controller.getMyWallet(asCustomer(1))).toBe('balance');
    expect(balance.execute).toHaveBeenCalledWith(1);
  });

  it('GET /wallets/me/ledger returns my history', async () => {
    const { controller, history } = setup();

    expect(await controller.getMyLedger(asCustomer(1), 20, 0)).toBe('history');
    expect(history.execute).toHaveBeenCalledWith(1, 20, 0);
  });

  it('a card top-up is done by the customer for themself', async () => {
    const { controller, topUp } = setup();

    await controller.topUpByCard(asCustomer(1), { amount: '50' }, 'key-1');

    expect(topUp.execute).toHaveBeenCalledWith(1, { amount: '50' }, WalletTopUpSource.SIMULATED_CARD, 'key-1', 1);
  });

  it('an agent cash top-up records the agent as the actor', async () => {
    const { controller, topUp } = setup();

    await controller.topUpByAgentCash(asCustomer(7), 1, { amount: '50' }, 'key-2');

    expect(topUp.execute).toHaveBeenCalledWith(1, { amount: '50' }, WalletTopUpSource.AGENT_CASH, 'key-2', 7);
  });

  it.each([undefined, 'abc', 0, -3])('refuses a request without a valid logged-in customer (%s)', (id) => {
    const { controller } = setup();

    expect(() => controller.getMyWallet(asCustomer(id))).toThrow(UnauthorizedException);
  });
});
