import { defaultEnv } from './default.env.ts';
import type { EnviromentInterface } from '../enivroment.interface.ts';

export const developmentEnv = (): EnviromentInterface => {
  return {
    ...defaultEnv(),
  };
};
