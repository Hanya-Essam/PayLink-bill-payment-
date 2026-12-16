import { defaultEnv } from './default.env.ts';
import type { EnviromentInterface } from '../enivroment.interface.ts';

export const productionEnv = (): EnviromentInterface => {
  return {
    ...defaultEnv(),
    port: 5000,
  };
};
