import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Content } from 'csdm/ui/components/content';
import { UnsupportedMap } from 'csdm/ui/components/unsupported-map';
import { Message } from 'csdm/ui/components/message';
import { useCurrentMatchMap } from 'csdm/ui/match/use-current-match-map';
import { useGetMapRadarSrc } from 'csdm/ui/maps/use-get-map-radar-src';
import { useCurrentMatch } from 'csdm/ui/match/use-current-match';
import { getOpeningKills } from 'csdm/ui/match/get-opening-kills';
import { OpeningDuelsMap } from './opening-duels-map';
import { RadarLevel } from 'csdm/ui/maps/radar-level';

export function OpeningDuelsMapLoader() {
  const match = useCurrentMatch();
  const map = useCurrentMatchMap();
  const getMapRadarFileSrc = useGetMapRadarSrc();

  const radarFileSrc = getMapRadarFileSrc(map?.name, match.game, RadarLevel.Upper);
  if (!map || !radarFileSrc) {
    return <UnsupportedMap />;
  }

  const openingKills = getOpeningKills(match.kills);
  if (openingKills.length === 0) {
    return <Message message={<Trans>No kills found.</Trans>} />;
  }

  return (
    <Content>
      <OpeningDuelsMap map={map} kills={openingKills} />
    </Content>
  );
}
