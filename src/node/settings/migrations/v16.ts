import type { AnalysisStatusFilter } from 'csdm/common/types/analysis-status-filter';
import type { Settings } from '../settings';
import type { Migration } from '../migration';

const v16: Migration = {
  schemaVersion: 16,
  run: (settings: Settings) => {
    settings.analyze.computeTimeToDamage = true;
    settings.matches.onlyWithBannedPlayers = false;
    settings.playerProfile.onlyWithBannedPlayers = false;
    settings.teamProfile.onlyWithBannedPlayers = false;
    settings.moveDeletedDemosToTrash = true;

    // @ts-expect-error Migrate analysisStatus to analysisStatuses
    const { analysisStatus, ...demos } = settings.demos;
    let analysisStatuses: AnalysisStatusFilter[] = [];
    if (analysisStatus === 'in-progress') {
      // Pending demos used to be part of the "in progress" status.
      analysisStatuses = ['pending', 'in-progress'];
    } else if (analysisStatus !== undefined && analysisStatus !== 'all') {
      analysisStatuses = [analysisStatus];
    }
    settings.demos = {
      ...demos,
      analysisStatuses,
    };

    return Promise.resolve(settings);
  },
};

export default v16;
