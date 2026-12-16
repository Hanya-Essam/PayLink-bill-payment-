import { BadRequestException, ConflictException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

export async function saveOrThrowConflict<T>(
  save: () => Promise<T>,
  message: string,
): Promise<T> {
  try {
    return await save();
  } catch (error) {
    if (isUniqueConstraintViolation(error)) {
      throw new ConflictException(message);
    }
    throw error;
  }
}

export function normalizeAmountRange(
  minimum: string,
  maximum: string,
): [string, string] {
  const minMinorUnits = toMinorUnits(minimum);
  const maxMinorUnits = toMinorUnits(maximum);
  if (minMinorUnits > maxMinorUnits) {
    throw new BadRequestException(
      'minAmount cannot be greater than maxAmount',
    );
  }
  return [formatMinorUnits(minMinorUnits), formatMinorUnits(maxMinorUnits)];
}

function toMinorUnits(amount: string): bigint {
  const match = /^(0|[1-9]\d{0,11})(?:\.(\d{1,2}))?$/.exec(amount);
  if (!match) {
    throw new BadRequestException(
      'Amount must be a non-negative decimal with at most 2 places',
    );
  }
  const [, whole, fraction = ''] = match;
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

function formatMinorUnits(amount: bigint): string {
  return `${amount / 100n}.${(amount % 100n).toString().padStart(2, '0')}`;
}

function isUniqueConstraintViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }
  const driverError: unknown = error.driverError;
  return (
    typeof driverError === 'object' &&
    driverError !== null &&
    'code' in driverError &&
    driverError.code === '23505'
  );
}
