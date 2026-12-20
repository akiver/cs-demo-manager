import { PlayerColor } from 'csdm/common/types/counter-strike';
import { tw } from 'csdm/ui/styles/tw';

export function getPlayerColorBorderClassName(color: PlayerColor | undefined) {
  if (color === undefined) {
    return undefined;
  }

  return {
    [PlayerColor.Grey]: tw`border border-cs-gray`,
    [PlayerColor.Yellow]: tw`border border-cs-yellow`,
    [PlayerColor.Purple]: tw`border border-cs-purple`,
    [PlayerColor.Green]: tw`border border-cs-green`,
    [PlayerColor.Blue]: tw`border border-cs-blue`,
    [PlayerColor.Orange]: tw`border border-cs-orange`,
  }[color];
}
