import React, { useEffect, useRef } from 'react';
import { Outlet } from '@tanstack/react-router';
import { Trans } from '@lingui/react/macro';
import { Status } from 'csdm/common/types/status';
import { LoadingMessage } from 'csdm/ui/components/loading-message';
import { useTeamState } from './use-team-state';
import { useFetchTeam } from './use-fetch-team';
import { LoadTeamError } from './load-team-error';

export function TeamLoader() {
  const { errorCode, status } = useTeamState();
  const fetchTeam = useFetchTeam();
  const shouldFetch = useRef(true);

  useEffect(() => {
    if (status === Status.Idle || shouldFetch.current) {
      shouldFetch.current = false;
      void fetchTeam();
    }
  });

  if (status === Status.Idle || status === Status.Loading) {
    return <LoadingMessage message={<Trans>Loading team…</Trans>} />;
  }

  if (status === Status.Error) {
    return <LoadTeamError errorCode={errorCode} />;
  }

  return <Outlet />;
}
