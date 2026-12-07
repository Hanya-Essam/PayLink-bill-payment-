export interface EnviromentInterface {
  port: number;
  nodeEnv: string;
  postgressUri: string;
  jwtSecret: string;
  expiresIn: string;
  refreshTokenExpiration: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  smtpFromEmail?: string;
  smtpFromName?: string;
  billerCallbackSecret?: string;
    electroCoUrl: string;
  aquaCoUrl: string;
  topUpNetUrl: string;
  billerTimeoutMs: number;
  publicBaseUrl: string;
  eventBusUrl?: string;
}