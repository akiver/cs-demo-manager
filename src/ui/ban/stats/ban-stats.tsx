import React, { useState, useEffect } from 'react';
import { Plural, Trans } from '@lingui/react/macro';
import { LoadingMessage } from 'csdm/ui/components/loading-message';
import { Message } from 'csdm/ui/components/message';
import { Status } from 'csdm/common/types/status';
import { RendererClientMessageName } from 'csdm/server/messages/renderer-client-message-name';
import { BanPerCompetitiveRankChart } from './ban-per-competitive-rank-chart';
import { useFormatNumber } from 'csdm/ui/hooks/use-format-number';
import { useWebSocketClient } from 'csdm/ui/hooks/use-web-socket-client';
import { NoStats } from 'csdm/ui/ban/stats/no-stats';
import { BanPerDateChart } from './ban-per-date-chart';
import { Panel, PanelBigValue, PanelTitle } from 'csdm/ui/components/panel';
import { Content } from 'csdm/ui/components/content';
import { ServerPushMessageName } from 'csdm/server/messages/server-push-message-name';
import { LastBans } from './last-bans';
import { BanPerPremierRankChart } from './ban-per-premier-rank-chart';
import type { BannedSteamAccount } from 'csdm/common/types/banned-steam-account';
import { roundNumber } from 'csdm/common/math/round-number';
import { useBanSettings } from 'csdm/ui/settings/bans/use-ban-settings';

function formatDateToDurationYears(date: string) {
  const now = Date.now();
  const duration = now - new Date(date).getTime();

  const millisecondsPerYear = 1000 * 60 * 60 * 24 * 365.25;
  const years = duration / millisecondsPerYear;

  return roundNumber(years, 1);
}

type State = {
  accountCount: number;
  bannedAccountCount: number;
  bannedAccountPercentage: number;
  bannedAccounts: BannedSteamAccount[];
  averageBannedAccountPerMatch: number;
  averageBannedAccountAgeInYears: number;
  medianBannedAccountAgeInYears: number;
};

export function BanStats() {
  const client = useWebSocketClient();
  const formatNumber = useFormatNumber();
  const { ignoreBanBeforeFirstSeen } = useBanSettings();
  const [status, setStatus] = useState<Status>(Status.Loading);
  const [stats, setStats] = useState<State>({
    bannedAccountCount: 0,
    accountCount: 0,
    bannedAccountPercentage: 0,
    averageBannedAccountPerMatch: 0,
    bannedAccounts: [],
    averageBannedAccountAgeInYears: 0,
    medianBannedAccountAgeInYears: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const stats = await client.send({
          name: RendererClientMessageName.FetchBanStats,
        });
        setStats({
          ...stats,
          medianBannedAccountAgeInYears: stats.medianBannedAccountAgeInMonths
            ? formatDateToDurationYears(stats.medianBannedAccountAgeInMonths)
            : 0,
          averageBannedAccountAgeInYears: stats.averageBannedAccountAgeInMonths
            ? formatDateToDurationYears(stats.averageBannedAccountAgeInMonths)
            : 0,
        });
        setStatus(Status.Success);
      } catch (error) {
        setStatus(Status.Error);
      }
    };

    void fetchStats();

    client.on(ServerPushMessageName.IgnoredSteamAccountsChanged, fetchStats);

    return () => {
      client.off(ServerPushMessageName.IgnoredSteamAccountsChanged, fetchStats);
    };
  }, [client, ignoreBanBeforeFirstSeen]);

  if (status === Status.Loading) {
    return <LoadingMessage message={<Trans>Loading ban stats…</Trans>} />;
  }

  if (status === Status.Error) {
    return <Message message={<Trans>An error occurred</Trans>} />;
  }

  const {
    bannedAccounts,
    bannedAccountCount,
    bannedAccountPercentage,
    averageBannedAccountPerMatch,
    accountCount,
    averageBannedAccountAgeInYears,
    medianBannedAccountAgeInYears,
  } = stats;

  if (accountCount === 0) {
    return <NoStats />;
  }

  return (
    <Content>
      <div className="flex flex-col gap-y-12">
        <div className="flex flex-wrap gap-12">
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">Players</Trans>
                </PanelTitle>
                <PanelBigValue>{formatNumber(accountCount)}</PanelBigValue>
              </>
            }
          />
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">Banned players</Trans>
                </PanelTitle>
                <PanelBigValue>{formatNumber(bannedAccountCount)}</PanelBigValue>
              </>
            }
          />
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">Banned players percentage</Trans>
                </PanelTitle>
                <PanelBigValue>{`${formatNumber(bannedAccountPercentage)}%`}</PanelBigValue>
              </>
            }
          />
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">AVG banned players/match</Trans>
                </PanelTitle>
                <PanelBigValue>{formatNumber(averageBannedAccountPerMatch)}</PanelBigValue>
              </>
            }
          />
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">AVG banned account age</Trans>
                </PanelTitle>
                <PanelBigValue>
                  <Plural value={averageBannedAccountAgeInYears} one="# year" other="# years" />
                </PanelBigValue>
              </>
            }
          />
          <Panel
            header={
              <>
                <PanelTitle>
                  <Trans context="Panel title">Median banned account age</Trans>
                </PanelTitle>
                <PanelBigValue>
                  <Plural value={medianBannedAccountAgeInYears} one="# year" other="# years" />
                </PanelBigValue>
              </>
            }
          />
        </div>
        <LastBans bannedAccounts={bannedAccounts} />
        <BanPerCompetitiveRankChart bannedAccounts={bannedAccounts} />
        <BanPerPremierRankChart bannedAccounts={bannedAccounts} />
        <BanPerDateChart bannedAccounts={bannedAccounts} />
      </div>
    </Content>
  );
}
