import type { Damage } from 'csdm/common/types/damage';
import { TeamNumber } from 'csdm/common/types/counter-strike';

export function isDamageBetweenOpponents(damage: Damage) {
  return (
    damage.attackerSide !== TeamNumber.UNASSIGNED &&
    damage.attackerSide !== damage.victimSide &&
    !damage.isAttackerControllingBot
  );
}
