import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Navigate } from '@tanstack/react-router';
import { buildMatchPlayerLink } from 'csdm/ui/links';
import { useCurrentMatch } from '../use-current-match';
import { Message } from 'csdm/ui/components/message';

export function MatchPlayersLoader() {
  const match = useCurrentMatch();

  if (match.players.length === 0) {
    return <Message message={<Trans>No players found.</Trans>} />;
  }

  return <Navigate {...buildMatchPlayerLink(match.checksum, match.players[0].steamId)} replace={true} state={true} />;
}
