import React from 'react';
import { useAnalyses } from 'csdm/ui/analyses/use-analyses';
import { NumberBadge } from '../components/number-badge';
import { NavigationRailBadge } from './navigation-rail-badge';
import { isAnalysisDoneStatus } from '../analyses/analysis-status';

export function PendingAnalysesBadge() {
  const analyses = useAnalyses();
  const analysesNotDone = analyses.filter((analysis) => {
    return isAnalysisDoneStatus(analysis.status);
  });

  return (
    <NavigationRailBadge>
      <NumberBadge number={analysesNotDone.length} />
    </NavigationRailBadge>
  );
}
