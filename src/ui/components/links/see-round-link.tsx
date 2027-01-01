import React from 'react';
import { Trans } from '@lingui/react/macro';
import { Link } from './link';
import { buildMatchRoundLink } from 'csdm/ui/links';

type Props = {
  checksum: string;
  roundNumber: number;
};

export function SeeRoundLink({ checksum, roundNumber }: Props) {
  return (
    <Link link={buildMatchRoundLink(checksum, roundNumber)}>
      <Trans context="Link">See round</Trans>
    </Link>
  );
}
