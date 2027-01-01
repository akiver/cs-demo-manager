import React from 'react';
import { Trans } from '@lingui/react/macro';
import { TableStatusBarSeparator } from 'csdm/ui/components/table/status-bar/table-status-bar-separator';
import { TableStatusBar } from 'csdm/ui/components/table/status-bar/table-status-bar';
import { DemosCount } from './demos-count';
import { SelectedDemoCount } from './selected-demo-count';
import { useDemosState } from '../use-demos-state';

export function DemosTableStatusBar() {
  const { isLoadingCancelled } = useDemosState();

  return (
    <TableStatusBar>
      <DemosCount />
      <TableStatusBarSeparator />
      <SelectedDemoCount />
      {isLoadingCancelled && (
        <>
          <TableStatusBarSeparator />
          <p>
            <Trans>Loading cancelled, some demos may be missing.</Trans>
          </p>
        </>
      )}
    </TableStatusBar>
  );
}
