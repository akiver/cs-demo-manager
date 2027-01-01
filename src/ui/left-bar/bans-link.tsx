import React, { useEffect, useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { LeftBarLink } from 'csdm/ui/left-bar/left-bar-link';
import { ShieldIcon } from '../icons/shield-icon';
import { useWebSocketClient } from '../hooks/use-web-socket-client';
import { useMatch } from '@tanstack/react-router';
import { SharedServerMessageName } from 'csdm/server/messages/shared-server-message-name';
import { LeftBarBadge } from './left-bar-badge';
import { NumberBadge } from '../components/number-badge';

function BanCountBadge({ banCount }: { banCount: number }) {
  return (
    <LeftBarBadge>
      <NumberBadge number={banCount} />
    </LeftBarBadge>
  );
}

export function BansLink() {
  const isBansPage = useMatch({ from: '/ban', shouldThrow: false }) !== undefined;
  const [{ count, wasBansPage }, setBanData] = useState({
    count: 0,
    wasBansPage: isBansPage,
  });
  const client = useWebSocketClient();

  useEffect(() => {
    const onNewBannedAccounts = (steamIds: string[]) => {
      setBanData((prevState) => ({ ...prevState, count: steamIds.length }));
    };

    client.on(SharedServerMessageName.NewBannedAccounts, onNewBannedAccounts);

    return () => {
      client.off(SharedServerMessageName.NewBannedAccounts, onNewBannedAccounts);
    };
  }, [client]);

  if (isBansPage !== wasBansPage) {
    setBanData((prev) => ({
      // reset the counter only when navigating away from the bans page
      count: wasBansPage ? 0 : prev.count,
      wasBansPage: isBansPage,
    }));
  }

  return (
    <LeftBarLink
      icon={
        <div className="relative size-full">
          <BanCountBadge banCount={count} />
          <ShieldIcon />
        </div>
      }
      tooltip={<Trans context="Tooltip">VAC bans</Trans>}
      link={{ to: '/ban' }}
    />
  );
}
