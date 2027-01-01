import React from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Trans, useLingui } from '@lingui/react/macro';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import { ShieldIcon } from 'csdm/ui/icons/shield-icon';
import { buildPlayerLink } from 'csdm/ui/links';
import { ActionBar } from 'csdm/ui/components/action-bar';
import { Avatar } from 'csdm/ui/components/avatar';
import { Tooltip } from 'csdm/ui/components/tooltip';
import { buildPlayerSteamProfileUrl } from 'csdm/ui/shared/build-player-steam-profile-url';
import { CompetitiveRank } from 'csdm/common/types/counter-strike';
import { PremierRank } from 'csdm/ui/components/premier-rank';
import { useDialog } from 'csdm/ui/components/dialogs/use-dialog';
import { PlayersTagsDialog } from 'csdm/ui/players/players-tags-dialogs';
import { Tags } from 'csdm/ui/components/tags/tags';
import type { Match } from 'csdm/common/types/match';
import { KebabMenu, KebabMenuItem } from 'csdm/ui/components/kebab-menu';
import { useClipboard } from 'csdm/ui/hooks/use-clipboard';
import { PlayerSwitcher } from './player-switcher';

type Props = {
  match: Match;
  player: MatchPlayer;
};

export function PlayerActionBar({ match, player }: Props) {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { copyToClipboard } = useClipboard();
  const { crosshairShareCode } = player;
  const { showDialog } = useDialog();
  const onEditTagsClick = () => {
    showDialog(<PlayersTagsDialog steamIds={[player.steamId]} defaultTagIds={player.tagIds} />);
  };

  return (
    <ActionBar
      start={
        <div className="flex w-max items-center gap-x-8">
          <div className="flex items-center gap-x-4">
            <Avatar avatarUrl={player.avatar} playerName={player.name} playerColor={player.color} size={30} />
            <p className="text-body-strong">{player.name}</p>
          </div>
          <div className="w-[64px]">
            {player.rank > CompetitiveRank.GlobalElite ? (
              <PremierRank rank={player.rank} />
            ) : (
              <img src={window.csdm.getRankImageSrc(player.rank)} />
            )}
          </div>
          {player.lastBanDate && (
            <Tooltip content={<Trans context="Tooltip">Banned player</Trans>}>
              <ShieldIcon width={20} height={20} className="text-red-600" />
            </Tooltip>
          )}
        </div>
      }
      center={<PlayerSwitcher match={match} player={player} />}
      end={
        <div className="flex w-max items-center gap-x-8">
          <Tags tagIds={player.tagIds} onEditClick={onEditTagsClick} />
          <div className="flex h-30">
            <KebabMenu label={t`Player actions`}>
              <KebabMenuItem
                onClick={async () => {
                  await navigate(buildPlayerLink(player.steamId));
                }}
              >
                <Trans context="Button">See global stats</Trans>
              </KebabMenuItem>
              <KebabMenuItem
                onClick={() => {
                  window.open(buildPlayerSteamProfileUrl(player.steamId));
                }}
              >
                <Trans context="Button">Open Steam profile</Trans>
              </KebabMenuItem>
              <KebabMenuItem onClick={() => copyToClipboard(player.steamId)}>
                <Trans>Copy SteamID</Trans>
              </KebabMenuItem>
              {crosshairShareCode !== null && (
                <KebabMenuItem onClick={() => copyToClipboard(crosshairShareCode)}>
                  <Trans context="Button">Copy crosshair code</Trans>
                </KebabMenuItem>
              )}
            </KebabMenu>
          </div>
        </div>
      }
    />
  );
}
