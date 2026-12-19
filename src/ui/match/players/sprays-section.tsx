import React, { useMemo } from 'react';
import { Trans } from '@lingui/react/macro';
import { analyzeSprays } from 'csdm/common/spray-control/analyze-sprays';
import { averageSprays } from 'csdm/common/spray-control/average-sprays';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { WeaponSprayCard } from 'csdm/ui/player/aim/weapon-spray-card';

type Props = {
  match: Match;
  player: MatchPlayer;
};

export function SpraysSection({ match, player }: Props) {
  const averages = useMemo(() => {
    const shots = match.shots.filter((shot) => {
      return shot.playerSteamId === player.steamId && !shot.isPlayerControllingBot;
    });
    const kills = match.kills.filter((kill) => kill.killerSteamId === player.steamId);

    return averageSprays(
      analyzeSprays({
        game: match.game,
        tickrate: match.tickrate,
        shots,
        kills,
      }),
    );
  }, [match, player.steamId]);

  if (averages.length === 0) {
    return null;
  }

  return (
    <section className="flex flex-col gap-y-8">
      <h2 className="text-body-strong">
        <Trans>Sprays</Trans>
      </h2>
      <div className="flex flex-wrap gap-12">
        {averages.map((average) => (
          <WeaponSprayCard key={average.weaponName} average={average} />
        ))}
      </div>
    </section>
  );
}
