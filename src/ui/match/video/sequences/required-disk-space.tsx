import React from 'react';
import { Trans } from '@lingui/react/macro';
import { bytesToGigabytes } from 'csdm/common/math/bytes-to-gigabytes';
import { bytesToMegabytes } from 'csdm/common/math/bytes-to-megabytes';
import { roundNumber } from 'csdm/common/math/round-number';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';

function MegaBytes({ mb }: { mb: number }) {
  const formatNumber = useFormatNumber();
  const roundedMb = formatNumber(roundNumber(mb, 2));

  return <Trans context="Disk usage in megabyte">~{roundedMb}MB</Trans>;
}

function GigaBytes({ gb }: { gb: number }) {
  const formatNumber = useFormatNumber();
  const roundedGb = formatNumber(roundNumber(gb, 2));

  return <Trans context="Disk usage in gigabyte">~{roundedGb}GB</Trans>;
}

type Props = {
  bytes: number;
};

export function RequiredDiskSpace({ bytes }: Props) {
  const minimumGigabyteWarning = 20;
  const mb = bytesToMegabytes(bytes);
  const gb = bytesToGigabytes(bytes);

  return (
    <span className={gb >= minimumGigabyteWarning ? 'text-red-600' : undefined}>
      {gb > 1 ? <GigaBytes gb={gb} /> : <MegaBytes mb={mb} />}
    </span>
  );
}
