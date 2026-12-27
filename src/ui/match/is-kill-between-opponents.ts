import type { Kill } from 'csdm/common/types/kill';
import { TeamNumber } from 'csdm/common/types/counter-strike';

export function isKillBetweenOpponents(kill: Kill) {
  return (
    kill.killerSide !== TeamNumber.UNASSIGNED && kill.killerSide !== kill.victimSide && !kill.isKillerControllingBot
  );
}
