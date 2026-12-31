import React from 'react';
import { Plural } from '@lingui/react/macro';
import type { CellProps } from 'csdm/ui/components/table/table-types';
import type { MatchTable } from 'csdm/common/types/match-table';
import { CountBadge, CountBadgeVariant } from 'csdm/ui/components/count-badge';
import { Tooltip } from 'csdm/ui/components/tooltip';

type Props = CellProps<MatchTable>;

export function BansCell({ data: match }: Props) {
  const { bannedPlayerCount } = match;
  if (bannedPlayerCount === 0) {
    return null;
  }

  return (
    <div className="flex justify-center">
      <Tooltip
        content={<Plural value={bannedPlayerCount} one="# banned player" other="# banned players" />}
        renderInPortal={true}
      >
        <div>
          <CountBadge count={bannedPlayerCount} variant={CountBadgeVariant.Danger} />
        </div>
      </Tooltip>
    </div>
  );
}
