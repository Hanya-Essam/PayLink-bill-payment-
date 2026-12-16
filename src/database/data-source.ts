import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { migrations } from './migrations/index.js';

// Used only by the TypeORM command line (npm run migration:*).
// The running app builds its own connection in core.module.ts.
export default new DataSource({
  type: 'postgres',
  url: process.env.POSTGRESS_URI,
  entities: [join(__dirname, '..', '**', '*.entity.js')],
  migrations,
});
