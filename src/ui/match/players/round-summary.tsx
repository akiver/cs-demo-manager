import React, { type ReactNode } from 'react';
import clsx from 'clsx';
import { Trans } from '@lingui/react/macro';
import { TeamNumber } from 'csdm/common/types/counter-strike';
import { CounterTerroristIcon } from 'csdm/ui/icons/counter-terrorist-icon';
import { TerroristIcon } from 'csdm/ui/icons/terrorist-icon';
import { getTeamColor } from 'csdm/ui/styles/get-team-color';
import type { PlayerRound } from './build-player-rounds';

export function RoundOutcome({ round }: { round: PlayerRound }) {
  const SideIcon = round.side === TeamNumber.CT ? CounterTerroristIcon : TerroristIcon;

  return (
    <div className="flex items-center gap-x-4" style={{ color: getTeamColor(round.side) }}>
      <SideIcon height={16} />
      <p className={clsx('text-body-strong', !round.hasWon && 'text-gray-700')}>
        {round.hasWon ? <Trans>Won</Trans> : <Trans>Lost</Trans>}
      </p>
    </div>
  );
}

type ChipProps = {
  children: ReactNode;
  action?: ReactNode;
};

function Chip({ children, action }: ChipProps) {
  return (
    <div className="flex items-center gap-x-4 rounded-4 bg-gray-200 px-8 py-4">
      <p className="text-caption">{children}</p>
      {action}
    </div>
  );
}

type RoundChipsProps = {
  round: PlayerRound;
  clutchAction: ReactNode;
};

export function RoundChips({ round, clutchAction }: RoundChipsProps) {
  const { clutch } = round;
  const opponentCount = clutch?.opponentCount;

  return (
    <div className="flex flex-wrap gap-4">
      {round.isOpeningKill && (
        <Chip>
          <Trans>Opening kill</Trans>
        </Chip>
      )}
      {round.isOpeningDeath && (
        <Chip>
          <Trans>Opening death</Trans>
        </Chip>
      )}
      {clutch !== undefined && (
        <Chip action={clutchAction}>
          {clutch.won ? <Trans>1v{opponentCount} won</Trans> : <Trans>1v{opponentCount} lost</Trans>}
        </Chip>
      )}
    </div>
  );
}
