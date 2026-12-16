import * as joi from 'joi';

export const envSchema = joi.object({
  PORT: joi.number().integer().default(3000),
  NODE_ENV: joi.string().required(),
  POSTGRESS_URI: joi.string().required(),
  JWT_SECRET: joi.string().required(),
  EXPIRES_IN: joi.string().required(),
  REFRESH_TOKEN_EXPIRATION: joi.string().required(),
  SMTP_HOST: joi.string().allow('').optional(),
  SMTP_PORT: joi.number().integer().port().optional(),
  SMTP_SECURE: joi.boolean().optional(),
  SMTP_USER: joi.string().allow('').optional(),
  SMTP_PASS: joi.string().allow('').optional(),
  SMTP_FROM_EMAIL: joi.string().email().allow('').optional(),
  SMTP_FROM_NAME: joi.string().allow('').optional(),
  BILLER_CALLBACK_SECRET: joi.string().allow('').optional(),
  ELECTROCO_URL: joi.string().uri().optional(),
  AQUACO_URL: joi.string().uri().optional(),
  TOPUPNET_URL: joi.string().uri().optional(),
  BILLER_TIMEOUT_MS: joi.number().integer().positive().optional(),
  PUBLIC_BASE_URL: joi.string().uri().optional(),
  EVENT_BUS_URL: joi
    .string()
    .uri({ scheme: ['amqp', 'amqps'] })
    .allow('')
    .optional(),
  // Fraud limits (business rules). Defaults are in src/fraud/fraud-limits.ts
  FRAUD_MIN_PAYMENT_EGP: joi.number().positive().optional(),
  FRAUD_MAX_PAYMENT_EGP: joi.number().positive().optional(),
  FRAUD_DAILY_LIMIT_BASIC_EGP: joi.number().positive().optional(),
  FRAUD_DAILY_LIMIT_VERIFIED_EGP: joi.number().positive().optional(),
  FRAUD_VELOCITY_MAX_PAYMENTS: joi.number().integer().positive().optional(),
  FRAUD_VELOCITY_WINDOW_SECONDS: joi.number().integer().positive().optional(),
  FRAUD_VELOCITY_BLOCK_MINUTES: joi.number().integer().positive().optional(),
});
