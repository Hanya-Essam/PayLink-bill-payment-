import { productionEnv } from './enviroment-modes/production.env.ts';
import { developmentEnv } from './enviroment-modes/development.env.ts';
import type { EnviromentInterface } from './enivroment.interface.ts';

const environments = {
  development: developmentEnv,
  production: productionEnv,
};

function isEnvironmentMode(value: string): value is keyof typeof environments {
  return Object.hasOwn(environments, value);
}

export default (): EnviromentInterface => {
  const nodeEnv = process.env.NODE_ENV ?? 'development';

  if (!isEnvironmentMode(nodeEnv)) {
    throw new Error(`Unsupported NODE_ENV: ${nodeEnv}`);
  }

  return environments[nodeEnv]();
};
