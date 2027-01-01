import React from 'react';
import { usePendingDownloadCount } from 'csdm/ui/downloads/pending/use-pending-download-count';
import { NavigationRailBadge } from './navigation-rail-badge';
import { NumberBadge } from '../components/number-badge';

export function PendingDownloadsBadge() {
  const pendingDownloadCount = usePendingDownloadCount();

  return (
    <NavigationRailBadge>
      <NumberBadge number={pendingDownloadCount} />
    </NavigationRailBadge>
  );
}
