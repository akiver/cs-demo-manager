import React, { useEffect } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { buildMatchRoundLink, buildMatchRoundsLink } from 'csdm/ui/links';
import { useCurrentMatch } from 'csdm/ui/match/use-current-match';
import { RoundTopBar } from './round-top-bar';
import { KillFeed } from './kill-feed';
import { Clutches } from './clutches';
import { EndReason } from './end-reason';
import { PlayersInformation } from './players-information';
import { Content } from 'csdm/ui/components/content';
import { RoundsNavigationBar } from '../rounds-navigation-bar';
import { PlayersEconomyChart } from './players-economy-chart';
import { RoundTags } from './round-tags';
import { Message } from 'csdm/ui/components/message';
import { Trans } from '@lingui/react/macro';
import { RoundCommentInput } from './round-comment-input';
import { hasModifierKey, isEditableTarget } from 'csdm/ui/keyboard/keyboard';

export function Round() {
  const match = useCurrentMatch();
  const params = useParams({ from: '/matches/$checksum/rounds/$number' });
  const roundNumber = Number.parseInt(params.number);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = async (event: KeyboardEvent) => {
      if (hasModifierKey(event) || isEditableTarget(event.target)) {
        return;
      }

      if (event.key === 'ArrowRight' && match.rounds.length > roundNumber) {
        await navigate({ ...buildMatchRoundLink(match.checksum, roundNumber + 1), state: true });
      } else if (event.key === 'ArrowLeft') {
        if (roundNumber > 1) {
          await navigate({ ...buildMatchRoundLink(match.checksum, roundNumber - 1), state: true });
        } else {
          await navigate({ ...buildMatchRoundsLink(match.checksum), state: true });
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  const round = match.rounds.find((round) => round.number === roundNumber);
  if (!round) {
    return <Message message={<Trans>Round number {roundNumber} not found.</Trans>} />;
  }

  return (
    <>
      <RoundTopBar />
      <Content>
        <div className="flex gap-8">
          <KillFeed />
          <Clutches />
          <EndReason />
          <RoundTags />
          <div className="max-h-[250px] w-full max-w-[512px]">
            <RoundCommentInput checksum={round.matchChecksum} number={round.number} comment={round.comment} />
          </div>
        </div>
        <div className="mt-12">
          <PlayersEconomyChart />
        </div>
        <div className="mt-12">
          <PlayersInformation />
        </div>
      </Content>
      <RoundsNavigationBar />
    </>
  );
}
