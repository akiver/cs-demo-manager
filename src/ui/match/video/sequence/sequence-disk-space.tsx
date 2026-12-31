import React from 'react';
import { Trans } from '@lingui/react/macro';
import { bytesToGigabytes } from 'csdm/common/math/bytes-to-gigabytes';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { useSequenceForm } from '../sequence/use-sequence-form';
import { useCurrentMatch } from 'csdm/ui/match/use-current-match';
import { useComputeRequiredBytes } from '../sequences/use-compute-require-bytes';

function useComputeRequiredDiskSpace() {
  const { sequence } = useSequenceForm();
  const match = useCurrentMatch();
  const computeRequiredGigabyte = useComputeRequiredBytes();

  const bytes = computeRequiredGigabyte(Number(sequence.startTick), Number(sequence.endTick), match.tickrate);

  return roundNumber(bytesToGigabytes(bytes), 2);
}

export function SequenceDiskSpace() {
  const formatNumber = useFormatNumber();
  const gigabytes = useComputeRequiredDiskSpace();
  const requiredDiskSpace = formatNumber(gigabytes);
  const minimumGigabyteWarning = 10;

  return (
    <span className={gigabytes >= minimumGigabyteWarning ? 'text-red-600' : undefined}>
      <Trans>
        ~<strong>{requiredDiskSpace}</strong>GB
      </Trans>
    </span>
  );
}
