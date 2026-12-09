import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261209_001959_phase2_full_schema from './20261209_001959_phase2_full_schema';

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261209_001959_phase2_full_schema.up,
    down: migration_20261209_001959_phase2_full_schema.down,
    name: '20261209_001959_phase2_full_schema'
  },
];
