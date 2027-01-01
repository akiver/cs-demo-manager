import React from 'react';
import { Trans } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { buildMatchRoundLink } from 'csdm/ui/links';
import { Content } from 'csdm/ui/components/content';
import { useCurrentMatch } from '../../use-current-match';
import { RoundsNavigationBar } from '../rounds-navigation-bar';
import { RoundsEntries } from './rounds-entries';
import { RoundsHistory } from './rounds-history';
import { Message } from 'csdm/ui/components/message';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';

export function Rounds() {
  const match = useCurrentMatch();
  const navigate = useNavigate();

  useKeyboardShortcut(
    'nextRound',
    async () => {
      if (match.rounds.length > 1) {
        await navigate({ ...buildMatchRoundLink(match.checksum, 1), state: true });
      }
    },
    { ignoreEditableTargets: true },
  );

  if (match.rounds.length === 0) {
    return <Message message={<Trans>No rounds found.</Trans>} />;
  }

  return (
    <>
      <Content>
        <RoundsHistory />
        <RoundsEntries />
      </Content>
      <RoundsNavigationBar />
    </>
  );
}
