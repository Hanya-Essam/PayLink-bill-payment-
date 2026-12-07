import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  formatMinorUnits,
  parseDecimalToMinorUnits,
  parsePositiveAmount,
  sumWalletBalances,
} from './money.util.js';

describe('money.util', () => {
  it('turns pounds into piasters without floating point errors', () => {
    expect(parseDecimalToMinorUnits('350')).toBe(35000n);
    expect(parseDecimalToMinorUnits('120.5')).toBe(12050n);
    expect(parseDecimalToMinorUnits('0.10')).toBe(10n);
    expect(parseDecimalToMinorUnits('-4.25')).toBe(-425n);
  });

  it.each(['abc', '1.234', '01', '', '1,5'])('refuses a bad amount: "%s"', (value) => {
    expect(() => parseDecimalToMinorUnits(value)).toThrow(BadRequestException);
  });

  it('a payment amount must be above zero', () => {
    expect(parsePositiveAmount('5.00')).toBe(500n);
    expect(() => parsePositiveAmount('0')).toThrow('Amount must be greater than zero');
    expect(() => parsePositiveAmount('-1')).toThrow('Amount must be greater than zero');
  });

  it('turns piasters back into a 2-decimal string', () => {
    expect(formatMinorUnits(35000n)).toBe('350.00');
    expect(formatMinorUnits(5n)).toBe('0.05');
    expect(formatMinorUnits(-425n)).toBe('-4.25');
    expect(formatMinorUnits(0n)).toBe('0.00');
  });

  it('sums the ledger into available and held balances', async () => {
    const getRawOne = vi.fn().mockResolvedValue({ available: '150.5', held: '20' });
    const builder = {
      innerJoin: () => builder,
      select: () => builder,
      addSelect: () => builder,
      where: () => builder,
      getRawOne,
    };
    const manager = { getRepository: () => ({ createQueryBuilder: () => builder }) };

    const balances = await sumWalletBalances(manager as never, 1);

    expect(balances).toEqual({ availableBalance: '150.50', heldBalance: '20.00' });
  });

  it('an empty wallet has zero balances', async () => {
    const builder = {
      innerJoin: () => builder,
      select: () => builder,
      addSelect: () => builder,
      where: () => builder,
      getRawOne: vi.fn().mockResolvedValue(undefined),
    };
    const manager = { getRepository: () => ({ createQueryBuilder: () => builder }) };

    expect(await sumWalletBalances(manager as never, 1)).toEqual({
      availableBalance: '0.00',
      heldBalance: '0.00',
    });
  });
});
