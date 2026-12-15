import * as migration_20261213_233235_initial_schema from './20261213_233235_initial_schema';

export const migrations = [
  {
    up: migration_20261213_233235_initial_schema.up,
    down: migration_20261213_233235_initial_schema.down,
    name: '20261213_233235_initial_schema'
  },
];
