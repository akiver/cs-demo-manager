import React from 'react';
import { Trans } from '@lingui/react/macro';
import type { LastMatch as Match } from 'csdm/common/types/last-match';
import { LastMatch } from './last-match';
import { Panel, PanelTitle } from 'csdm/ui/components/panel';

function renderMatches(matches: Match[]) {
  if (matches.length === 0) {
    return (
      <p>
        <Trans>No matches.</Trans>
      </p>
    );
  }

  return (
    <div className="@container -mx-4">
      <div className="grid grid-cols-[auto_auto_minmax(0,auto)_1fr] gap-x-12 @[520px]:grid-flow-col @[520px]:grid-cols-[repeat(2,auto_auto_minmax(0,auto)_1fr)] @[520px]:grid-rows-[repeat(4,auto)]">
        {matches.map((match) => {
          return <LastMatch key={match.checksum} match={match} />;
        })}
      </div>
    </div>
  );
}

type Props = {
  matches: Match[];
};

export function LastMatches({ matches }: Props) {
  return (
    <Panel
      header={
        <PanelTitle>
          <Trans context="Panel title">Last matches</Trans>
        </PanelTitle>
      }
    >
      {renderMatches(matches)}
    </Panel>
  );
}
