//factroy function used to create
import type { EnviromentInterface } from '../enivroment.interface.ts';

export const defaultEnv = (): EnviromentInterface => {
  const nodeEnv = process.env.NODE_ENV;
  const postgressUri = process.env.POSTGRESS_URI;

  if (!nodeEnv) {
    throw new Error('NODE_ENV must be configured.');
  }

  if (!postgressUri) {
    throw new Error('POSTGRESS_URI must be configured.');
  }

  return {
    port: Number(process.env.PORT ?? 3000),
    nodeEnv,
    postgressUri,
     jwtSecret: process.env.JWT_SECRET as string,
    expiresIn: process.env.EXPIRES_IN as string,
    refreshTokenExpiration: process.env.REFRESH_TOKEN_EXPIRATION as string,
    smtpHost: process.env.SMTP_HOST,
    smtpPort: process.env.SMTP_PORT
      ? Number(process.env.SMTP_PORT)
      : undefined,
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
    smtpFromEmail: process.env.SMTP_FROM_EMAIL,
    smtpFromName: process.env.SMTP_FROM_NAME,
    billerCallbackSecret: process.env.BILLER_CALLBACK_SECRET,
    electroCoUrl: process.env.ELECTROCO_URL ?? 'http://localhost:4001',
    aquaCoUrl: process.env.AQUACO_URL ?? 'http://localhost:4002',
    topUpNetUrl: process.env.TOPUPNET_URL ?? 'http://localhost:4003',
    billerTimeoutMs: Number(process.env.BILLER_TIMEOUT_MS ?? 10000),
    publicBaseUrl: process.env.PUBLIC_BASE_URL ?? 'http://localhost:3000',
    eventBusUrl: process.env.EVENT_BUS_URL || undefined,
  };
};
