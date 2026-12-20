import React, { useState } from 'react';
import clsx from 'clsx';
import { PlayerColor } from 'csdm/common/types/counter-strike';
import { getPlayerColorBorderClassName } from 'csdm/ui/styles/get-player-color-border-class-name';
import { tw } from 'csdm/ui/styles/tw';
import { getPlayerInitials } from 'csdm/ui/shared/get-player-initials';

function getPlayerColorFillClassName(color: PlayerColor | undefined) {
  if (color === undefined) {
    return tw`bg-gray-200`;
  }

  return {
    [PlayerColor.Grey]: tw`bg-cs-gray/30`,
    [PlayerColor.Yellow]: tw`bg-cs-yellow/30`,
    [PlayerColor.Purple]: tw`bg-cs-purple/30`,
    [PlayerColor.Green]: tw`bg-cs-green/30`,
    [PlayerColor.Blue]: tw`bg-cs-blue/30`,
    [PlayerColor.Orange]: tw`bg-cs-orange/30`,
  }[color];
}

type Props = {
  avatarUrl: string | null;
  playerName?: string;
  playerColor?: PlayerColor;
  size?: number;
  showNameOnHover?: boolean;
};

export function Avatar({ avatarUrl, playerName, playerColor, size, showNameOnHover = true }: Props) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = avatarUrl && avatarUrl !== failedUrl ? avatarUrl : null;
  const title = showNameOnHover ? playerName : undefined;
  const borderClassName = getPlayerColorBorderClassName(playerColor) ?? tw`border border-gray-300`;
  const initials = src !== null || playerName === undefined ? '' : getPlayerInitials(playerName);
  if (initials !== '') {
    const pixelSize = size ?? 100;

    return (
      <div
        role="img"
        aria-label={playerName}
        title={title}
        className={clsx(
          'flex size-[100px] shrink-0 items-center justify-center leading-none font-semibold text-gray-900 select-none',
          borderClassName,
          getPlayerColorFillClassName(playerColor),
        )}
        style={{
          width: pixelSize,
          height: pixelSize,
          fontSize: Math.round(pixelSize * 0.4),
        }}
      >
        {initials}
      </div>
    );
  }

  const onError = () => {
    setFailedUrl(avatarUrl);
  };

  return (
    <img
      className={clsx('size-[100px]', borderClassName)}
      style={{
        width: size,
        height: size,
      }}
      alt={playerName}
      title={title}
      src={src ?? window.csdm.getDefaultPlayerAvatar()}
      onError={onError}
    />
  );
}
