import type { Demo } from 'csdm/common/types/demo';
import { useDemosState } from './use-demos-state';
import { useDemosSettings } from 'csdm/ui/settings/use-demos-settings';
import { AnalysisStatusFilter } from 'csdm/common/types/analysis-status-filter';
import { useGetDemoAnalysisStatus } from 'csdm/ui/analyses/use-get-demo-analysis-status';
import { AnalysisStatus } from 'csdm/common/types/analysis-status';
import { isAnalysisErrorStatus } from '../analyses/analysis-status';

function isMatchingStatus(filter: AnalysisStatusFilter, status: AnalysisStatus | undefined) {
  if (status === undefined) {
    return filter === AnalysisStatusFilter.NotInDatabase;
  }

  switch (filter) {
    case AnalysisStatusFilter.Pending:
      return status === AnalysisStatus.Pending;
    case AnalysisStatusFilter.InProgress:
      return (
        status === AnalysisStatus.Analyzing ||
        status === AnalysisStatus.AnalyzeSuccess ||
        status === AnalysisStatus.Inserting
      );
    case AnalysisStatusFilter.InDatabase:
      return status === AnalysisStatus.InsertSuccess;
    case AnalysisStatusFilter.Error:
      return isAnalysisErrorStatus(status);
    default:
      return false;
  }
}

export function useDemos(): Demo[] {
  const demosState = useDemosState();
  const getDemoAnalysisStatus = useGetDemoAnalysisStatus();
  const { analysisStatuses } = useDemosSettings();

  if (analysisStatuses.length === 0) {
    return demosState.entities;
  }

  return demosState.entities.filter((demo) => {
    const status = getDemoAnalysisStatus(demo.checksum);

    return analysisStatuses.some((filter) => isMatchingStatus(filter, status));
  });
}
