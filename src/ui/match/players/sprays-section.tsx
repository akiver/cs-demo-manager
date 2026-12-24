import React, { useMemo } from 'react';
import { Trans } from '@lingui/react/macro';
import { analyzeSprays } from 'csdm/common/spray-control/analyze-sprays';
import { averageSprays } from 'csdm/common/spray-control/average-sprays';
import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { Section } from 'csdm/ui/components/section';
import { WeaponSprayCard } from 'csdm/ui/player/aim/weapon-spray-card';

function NoSprays({ match }: { match: Match }) {
  const isAnalysisOutdated = match.shots.length > 0 && match.shots.every((shot) => shot.fireMode === -1);

  return (
    <div className="rounded-4 border border-gray-300 bg-gray-75 p-8 text-gray-700">
      {isAnalysisOutdated ? (
        <p>
          <Trans>This demo was analyzed with a previous version, analyze it again to see the sprays.</Trans>
        </p>
      ) : (
        <>
          <p>
            <Trans>The player didn't spray enough with a weapon to tell how they control its recoil.</Trans>
          </p>
          <p>
            <Trans>
              It takes at least 3 sprays with the same weapon, each long enough to have 2 degrees of recoil.
            </Trans>
          </p>
        </>
      )}
    </div>
  );
}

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

  return (
    <Section title={<Trans>Sprays</Trans>}>
      {averages.length === 0 ? (
        <NoSprays match={match} />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-12">
          {averages.map((average) => {
            return <WeaponSprayCard key={average.weaponName} average={average} />;
          })}
        </div>
      )}
    </Section>
  );
}
