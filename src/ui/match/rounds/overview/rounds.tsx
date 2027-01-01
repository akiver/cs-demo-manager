import React, { useEffect } from 'react';
import { Trans } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { buildMatchRoundLink } from 'csdm/ui/links';
import { Content } from 'csdm/ui/components/content';
import { useCurrentMatch } from '../../use-current-match';
import { RoundsNavigationBar } from '../rounds-navigation-bar';
import { RoundsEntries } from './rounds-entries';
import { RoundsHistory } from './rounds-history';
import { Message } from 'csdm/ui/components/message';
import { hasModifierKey, isEditableTarget } from 'csdm/ui/keyboard/keyboard';

export function Rounds() {
  const match = useCurrentMatch();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = async (event: KeyboardEvent) => {
      if (hasModifierKey(event) || isEditableTarget(event.target)) {
        return;
      }

      const { rounds } = match;
      if (event.key === 'ArrowRight' && rounds.length > 1) {
        await navigate({ ...buildMatchRoundLink(match.checksum, 1), state: true });
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  });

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
