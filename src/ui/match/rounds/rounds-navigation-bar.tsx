import React from 'react';
import { Link, useParams, type LinkProps } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { useCurrentMatch } from '../use-current-match';
import { buildMatchRoundLink, buildMatchRoundsLink } from 'csdm/ui/links';
import { tw } from 'csdm/ui/styles/tw';

type RoundLinkProps = {
  children: React.ReactNode;
  link: LinkProps;
  exact?: boolean;
};

function RoundLink({ children, link, exact }: RoundLinkProps) {
  return (
    <Link
      {...link}
      state={true}
      activeOptions={{ exact, includeSearch: false }}
      className="flex h-[50px] cursor-pointer flex-col items-center justify-center border-r border-r-gray-300"
      activeProps={{ className: tw`bg-gray-200 hover:bg-gray-200` }}
      inactiveProps={{ className: tw`bg-gray-50 hover:bg-gray-100` }}
    >
      <div className="flex min-w-40 items-center justify-center px-8">{children}</div>
    </Link>
  );
}

export function RoundsNavigationBar() {
  const { checksum, rounds } = useCurrentMatch();
  const { number } = useParams({ strict: false });
  let previousRoundLink: LinkProps;
  let nextRoundLink: LinkProps;
  if (number) {
    const currentRoundNumber = Number(number);
    previousRoundLink = buildMatchRoundLink(checksum, Math.max(1, currentRoundNumber - 1));
    nextRoundLink = buildMatchRoundLink(checksum, Math.min(currentRoundNumber + 1, rounds.length));
  } else {
    previousRoundLink = buildMatchRoundsLink(checksum);
    nextRoundLink = buildMatchRoundLink(checksum, 1);
  }

  return (
    <div className="mt-auto flex h-[50px] border-t border-t-gray-300">
      <RoundLink link={buildMatchRoundsLink(checksum)} exact={true}>
        <p>
          <Trans>Overview</Trans>
        </p>
      </RoundLink>
      <RoundLink link={previousRoundLink}>
        <p className="text-body-strong">{`<`}</p>
      </RoundLink>
      <div className="flex overflow-x-auto overflow-y-hidden">
        {rounds.map((round) => {
          return (
            <RoundLink key={`round-${round.number}`} link={buildMatchRoundLink(checksum, round.number)} exact={true}>
              {round.number}
            </RoundLink>
          );
        })}
      </div>
      <RoundLink link={nextRoundLink}>
        <p className="text-body-strong">{`>`}</p>
      </RoundLink>
    </div>
  );
}
