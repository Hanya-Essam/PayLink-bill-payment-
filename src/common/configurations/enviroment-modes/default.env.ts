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
  };
};
