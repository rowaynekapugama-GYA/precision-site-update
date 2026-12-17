import * as migration_20261009_025616_initial from './20261009_025616_initial';
import * as migration_20261014_011040_revisions_20261014 from './20261014_011040_revisions_20261014';
import * as migration_20261019_074239_client_round_2_20261019 from './20261019_074239_client_round_2_20261019';
import * as migration_20261028_004622_blob_object_key from './20261028_004622_blob_object_key';
import * as migration_20261105_014246_search_console from './20261105_014246_search_console';
import * as migration_20261112_110639_call_tracking_number from './20261112_110639_call_tracking_number';
import * as migration_20261112_113737_call_tracking_ads_number from './20261112_113737_call_tracking_ads_number';
import * as migration_20261127_013708_virtual_tour_url from './20261127_013708_virtual_tour_url';
import * as migration_20261217_094538_price_list_patient_email from './20261217_094538_price_list_patient_email';

export const migrations = [
  {
    up: migration_20261009_025616_initial.up,
    down: migration_20261009_025616_initial.down,
    name: '20261009_025616_initial',
  },
  {
    up: migration_20261014_011040_revisions_20261014.up,
    down: migration_20261014_011040_revisions_20261014.down,
    name: '20261014_011040_revisions_20261014',
  },
  {
    up: migration_20261019_074239_client_round_2_20261019.up,
    down: migration_20261019_074239_client_round_2_20261019.down,
    name: '20261019_074239_client_round_2_20261019',
  },
  {
    up: migration_20261028_004622_blob_object_key.up,
    down: migration_20261028_004622_blob_object_key.down,
    name: '20261028_004622_blob_object_key',
  },
  {
    up: migration_20261105_014246_search_console.up,
    down: migration_20261105_014246_search_console.down,
    name: '20261105_014246_search_console',
  },
  {
    up: migration_20261112_110639_call_tracking_number.up,
    down: migration_20261112_110639_call_tracking_number.down,
    name: '20261112_110639_call_tracking_number',
  },
  {
    up: migration_20261112_113737_call_tracking_ads_number.up,
    down: migration_20261112_113737_call_tracking_ads_number.down,
    name: '20261112_113737_call_tracking_ads_number',
  },
  {
    up: migration_20261127_013708_virtual_tour_url.up,
    down: migration_20261127_013708_virtual_tour_url.down,
    name: '20261127_013708_virtual_tour_url',
  },
  {
    up: migration_20261217_094538_price_list_patient_email.up,
    down: migration_20261217_094538_price_list_patient_email.down,
    name: '20261217_094538_price_list_patient_email'
  },
];
