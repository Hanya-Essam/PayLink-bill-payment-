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
  };
};
