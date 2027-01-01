import React, { useEffect, useState } from 'react';
import { Trans } from '@lingui/react/macro';
import { NavigationRailLink } from 'csdm/ui/navigation-rail/navigation-rail-link';
import { ShieldIcon } from '../icons/shield-icon';
import { useWebSocketClient } from '../hooks/use-web-socket-client';
import { useMatch } from '@tanstack/react-router';
import { SharedServerMessageName } from 'csdm/server/messages/shared-server-message-name';
import { NavigationRailBadge } from './navigation-rail-badge';
import { NumberBadge } from '../components/number-badge';

function BanCountBadge({ banCount }: { banCount: number }) {
  return (
    <NavigationRailBadge>
      <NumberBadge number={banCount} />
    </NavigationRailBadge>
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
    <NavigationRailLink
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
