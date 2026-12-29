import React from 'react';
import { usePlayer } from '../use-player';
import { ComparisonCaption } from '../comparison-caption';
import { MapsStats } from 'csdm/ui/components/maps-stats';

export function PlayerMaps() {
  const { mapsStats, previousPeriod } = usePlayer();

  return (
    <MapsStats
      mapsStats={mapsStats}
      previousMapsStats={previousPeriod?.player === undefined ? undefined : previousPeriod.mapsStats}
      caption={previousPeriod !== undefined && <ComparisonCaption />}
    />
  );
}
