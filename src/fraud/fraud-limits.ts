import { parseDecimalToMinorUnits } from '../wallets/utils/money.util.js';

// The fraud limits are business rules (brief 2.6), so they live in
// configuration, not in code. Each one can be changed in .env (or in the
// environment of the container) and the defaults are the brief's values.

export interface FraudLimits {
  minPaymentMinor: bigint;
  maxPaymentMinor: bigint;
  dailyLimitBasicMinor: bigint;
  dailyLimitVerifiedMinor: bigint;
  velocityMaxPayments: number;
  velocityWindowMs: number;
  velocityBlockMs: number;
}

export const FRAUD_LIMITS = Symbol('FRAUD_LIMITS');

export const FRAUD_LIMIT_DEFAULTS = {
  FRAUD_MIN_PAYMENT_EGP: '5',
  FRAUD_MAX_PAYMENT_EGP: '10000',
  FRAUD_DAILY_LIMIT_BASIC_EGP: '5000',
  FRAUD_DAILY_LIMIT_VERIFIED_EGP: '30000',
  FRAUD_VELOCITY_MAX_PAYMENTS: '5',
  FRAUD_VELOCITY_WINDOW_SECONDS: '60',
  FRAUD_VELOCITY_BLOCK_MINUTES: '10',
} as const;

type FraudSetting = keyof typeof FRAUD_LIMIT_DEFAULTS;

export function loadFraudLimits(
  env: Record<string, string | undefined> = process.env,
): FraudLimits {
  const read = (name: FraudSetting) => env[name] || FRAUD_LIMIT_DEFAULTS[name];
  return {
    minPaymentMinor: parseDecimalToMinorUnits(read('FRAUD_MIN_PAYMENT_EGP')),
    maxPaymentMinor: parseDecimalToMinorUnits(read('FRAUD_MAX_PAYMENT_EGP')),
    dailyLimitBasicMinor: parseDecimalToMinorUnits(
      read('FRAUD_DAILY_LIMIT_BASIC_EGP'),
    ),
    dailyLimitVerifiedMinor: parseDecimalToMinorUnits(
      read('FRAUD_DAILY_LIMIT_VERIFIED_EGP'),
    ),
    velocityMaxPayments: Number(read('FRAUD_VELOCITY_MAX_PAYMENTS')),
    velocityWindowMs: Number(read('FRAUD_VELOCITY_WINDOW_SECONDS')) * 1000,
    velocityBlockMs: Number(read('FRAUD_VELOCITY_BLOCK_MINUTES')) * 60_000,
  };
}

// 1000000n -> "10,000.00", for messages the customer reads
export function formatEgp(minor: bigint): string {
  const whole = (minor / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${whole}.${(minor % 100n).toString().padStart(2, '0')}`;
}
