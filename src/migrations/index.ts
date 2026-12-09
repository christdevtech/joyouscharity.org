import * as migration_20260918_151419_initial from './20260918_151419_initial';
import * as migration_20261209_001959_phase2_full_schema from './20261209_001959_phase2_full_schema';
import * as migration_20261209_110745_hero_slideshow from './20261209_110745_hero_slideshow';
import * as migration_20261209_113331_modular_cms_pages from './20261209_113331_modular_cms_pages';
import * as migration_20261209_215452_camerpay_payment_links from './20261209_215452_camerpay_payment_links';

export const migrations = [
  {
    up: migration_20260918_151419_initial.up,
    down: migration_20260918_151419_initial.down,
    name: '20260918_151419_initial',
  },
  {
    up: migration_20261209_001959_phase2_full_schema.up,
    down: migration_20261209_001959_phase2_full_schema.down,
    name: '20261209_001959_phase2_full_schema',
  },
  {
    up: migration_20261209_110745_hero_slideshow.up,
    down: migration_20261209_110745_hero_slideshow.down,
    name: '20261209_110745_hero_slideshow',
  },
  {
    up: migration_20261209_113331_modular_cms_pages.up,
    down: migration_20261209_113331_modular_cms_pages.down,
    name: '20261209_113331_modular_cms_pages',
  },
  {
    up: migration_20261209_215452_camerpay_payment_links.up,
    down: migration_20261209_215452_camerpay_payment_links.down,
    name: '20261209_215452_camerpay_payment_links'
  },
];
