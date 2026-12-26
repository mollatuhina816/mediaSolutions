import * as migration_20261222_071806_initial from './20261222_071806_initial';
import * as migration_20261222_085722_website from './20261222_085722_website';
import * as migration_20261222_090016_remove_hosting_test from './20261222_090016_remove_hosting_test';
import * as migration_20261222_124642_client_reviews from './20261222_124642_client_reviews';
import * as migration_20261223_092212_partner_company from './20261223_092212_partner_company';
import * as migration_20261224_063739_featured_reviews from './20261224_063739_featured_reviews';
import * as migration_20261224_114739_project_previews from './20261224_114739_project_previews';
import * as migration_20261224_123142_service_samples from './20261224_123142_service_samples';

export const migrations = [
  {
    up: migration_20261222_071806_initial.up,
    down: migration_20261222_071806_initial.down,
    name: '20261222_071806_initial',
  },
  {
    up: migration_20261222_085722_website.up,
    down: migration_20261222_085722_website.down,
    name: '20261222_085722_website',
  },
  {
    up: migration_20261222_090016_remove_hosting_test.up,
    down: migration_20261222_090016_remove_hosting_test.down,
    name: '20261222_090016_remove_hosting_test',
  },
  {
    up: migration_20261222_124642_client_reviews.up,
    down: migration_20261222_124642_client_reviews.down,
    name: '20261222_124642_client_reviews',
  },
  {
    up: migration_20261223_092212_partner_company.up,
    down: migration_20261223_092212_partner_company.down,
    name: '20261223_092212_partner_company',
  },
  {
    up: migration_20261224_063739_featured_reviews.up,
    down: migration_20261224_063739_featured_reviews.down,
    name: '20261224_063739_featured_reviews',
  },
  {
    up: migration_20261224_114739_project_previews.up,
    down: migration_20261224_114739_project_previews.down,
    name: '20261224_114739_project_previews',
  },
  {
    up: migration_20261224_123142_service_samples.up,
    down: migration_20261224_123142_service_samples.down,
    name: '20261224_123142_service_samples'
  },
];
