import type { Settings } from '../settings';
import type { Migration } from '../migration';

const v16: Migration = {
  schemaVersion: 16,
  run: (settings: Settings) => {
    settings.analyze.computeTimeToDamage = true;
    settings.matches.onlyWithBannedPlayers = false;
    settings.playerProfile.onlyWithBannedPlayers = false;
    settings.teamProfile.onlyWithBannedPlayers = false;

    return Promise.resolve(settings);
  },
};

export default v16;
