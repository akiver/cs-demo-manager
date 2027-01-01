import React from 'react';
import { useLocation, useParams } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { TabLinks } from 'csdm/ui/components/tabs/tab-links';
import { TabLink } from 'csdm/ui/components/tabs/tab-link';
import { buildMatchLink } from 'csdm/ui/links';
import { NextLink, PreviousLink } from 'csdm/ui/components/links';
import { useCurrentMatch } from './use-current-match';
import { isCounterStrikeStartable } from 'csdm/ui/hooks/use-counter-strike';
import { useCurrentMatchSequences } from 'csdm/ui/match/video/sequences/use-current-match-sequences';
import { TabLinkNumberBadge } from 'csdm/ui/components/tabs/tab-link-number-badge';
import { useShortcutLabel } from 'csdm/ui/keyboard/use-shortcut-label';

function PreviousMatchLink() {
  const location = useLocation();
  const siblingChecksums = location.state.siblingChecksums ?? [];
  const { checksum: currentChecksum } = useParams({ from: '/matches/$checksum' });
  const currentMatchIndex = siblingChecksums.findIndex((checksum) => checksum === currentChecksum);
  const previousMatchChecksum = siblingChecksums[currentMatchIndex - 1];
  const link = previousMatchChecksum === undefined ? undefined : buildMatchLink(previousMatchChecksum);
  const shortcut = useShortcutLabel('openPreviousSibling');

  return <PreviousLink link={link} tooltip={<Trans>Previous match ({shortcut})</Trans>} />;
}

function NextMatchLink() {
  const { checksum: currentChecksum } = useParams({ from: '/matches/$checksum' });
  const location = useLocation();
  const siblingChecksums = location.state.siblingChecksums ?? [];
  const currentMatchIndex = siblingChecksums.findIndex((checksum) => checksum === currentChecksum);
  const nextMatchChecksum = siblingChecksums[currentMatchIndex + 1];
  const link = nextMatchChecksum === undefined ? undefined : buildMatchLink(nextMatchChecksum);
  const shortcut = useShortcutLabel('openNextSibling');

  return <NextLink link={link} tooltip={<Trans>Next match ({shortcut})</Trans>} />;
}

export function MatchTabs() {
  const match = useCurrentMatch();
  const sequences = useCurrentMatchSequences();
  const params = { checksum: match.checksum };

  return (
    <TabLinks>
      <PreviousMatchLink />
      <TabLink link={{ to: '/matches/$checksum', params }}>
        <Trans context="Tab link">Overview</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/rounds', params }} exact={false}>
        <Trans context="Tab link">Rounds</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/players', params }} exact={false}>
        <Trans context="Tab link">Players</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/heatmap', params }}>
        <Trans context="Tab link">Heatmap</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/weapons', params }}>
        <Trans context="Tab link">Weapons</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/duels', params }} exact={false}>
        <Trans context="Tab link">Duels</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/grenades', params }} exact={false}>
        <Trans context="Tab link">Grenades</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/economy', params }}>
        <Trans context="Tab link">Economy</Trans>
      </TabLink>
      <TabLink link={{ to: '/matches/$checksum/viewer-2d', params }} exact={false}>
        <Trans context="Tab link">2D viewer</Trans>
      </TabLink>
      {isCounterStrikeStartable(match.game) && (
        <div className="relative">
          <TabLink link={{ to: '/matches/$checksum/video', params }}>
            <Trans context="Tab link">Video</Trans>
          </TabLink>
          <TabLinkNumberBadge number={sequences.length} />
        </div>
      )}
      <TabLink link={{ to: '/matches/$checksum/chat', params }}>
        <Trans context="Tab link">Chat</Trans>
      </TabLink>
      <NextMatchLink />
    </TabLinks>
  );
}
