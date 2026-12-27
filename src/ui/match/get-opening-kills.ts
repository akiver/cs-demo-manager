import type { Kill } from 'csdm/common/types/kill';
import { isKillBetweenOpponents } from './is-kill-between-opponents';

export function getOpeningKills(kills: Kill[]): Kill[] {
  const openingKillPerRound = new Map<number, Kill>();
  for (const kill of kills) {
    if (!openingKillPerRound.has(kill.roundNumber) && isKillBetweenOpponents(kill)) {
      openingKillPerRound.set(kill.roundNumber, kill);
    }
  }

  return [...openingKillPerRound.values()];
}
