import { BadRequestException } from '@nestjs/common';

const DECIMAL_AMOUNT = /^(?:0|[1-9]\d{0,11})(?:\.\d{1,2})?$/;

export function parseAmountToMinorUnits(amount: string): bigint {
  if (!DECIMAL_AMOUNT.test(amount)) {
    throw new BadRequestException(
      'Amount must be a decimal with at most 2 places',
    );
  }
  const [whole, fraction = ''] = amount.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

export function formatMinorUnits(amount: bigint): string {
  return `${amount / 100n}.${(amount % 100n).toString().padStart(2, '0')}`;
}

