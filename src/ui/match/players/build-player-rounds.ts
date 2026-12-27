import type { Match } from 'csdm/common/types/match';
import type { MatchPlayer } from 'csdm/common/types/match-player';
import type { Clutch } from 'csdm/common/types/clutch';
import type { TeamNumber } from 'csdm/common/types/counter-strike';
import type { Kill } from 'csdm/common/types/kill';
import { sumBy } from 'csdm/common/math/sum-by';
import { getOpeningKills } from 'csdm/ui/match/get-opening-kills';
import { isDamageBetweenOpponents } from 'csdm/ui/match/is-damage-between-opponents';
import { isKillBetweenOpponents } from 'csdm/ui/match/is-kill-between-opponents';

export type PlayerRound = {
  number: number;
  freezetimeEndTick: number;
  side: TeamNumber;
  hasWon: boolean;
  killCount: number;
  headshotKillCount: number;
  hasDied: boolean;
  events: Kill[];
  damage: number;
  isOpeningKill: boolean;
  isOpeningDeath: boolean;
  clutch: Clutch | undefined;
  hasPlantedBomb: boolean;
  hasDefusedBomb: boolean;
  hasRescuedHostage: boolean;
};

export function buildPlayerRounds(match: Match, player: MatchPlayer): PlayerRound[] {
  const isTeamA = player.teamName === match.teamA.name;
  const openingKills = getOpeningKills(match.kills);

  return match.rounds
    .toSorted((roundA, roundB) => roundA.number - roundB.number)
    .map((round) => {
      const roundKills = match.kills.filter((kill) => kill.roundNumber === round.number);
      const kills = roundKills.filter((kill) => {
        return kill.killerSteamId === player.steamId && isKillBetweenOpponents(kill);
      });
      const openingKill = openingKills.find((kill) => kill.roundNumber === round.number);
      // Damage done to teammates is left out so that the value is consistent with the ADR.
      const damage = sumBy(
        match.damages.filter((damage) => {
          return (
            damage.roundNumber === round.number &&
            damage.attackerSteamId === player.steamId &&
            isDamageBetweenOpponents(damage)
          );
        }),
        (damage) => damage.healthDamage,
      );

      return {
        number: round.number,
        freezetimeEndTick: round.freezetimeEndTick,
        side: isTeamA ? round.teamASide : round.teamBSide,
        hasWon: round.winnerTeamName === player.teamName,
        killCount: kills.length,
        headshotKillCount: kills.filter((kill) => kill.isHeadshot).length,
        hasDied: roundKills.some((kill) => kill.victimSteamId === player.steamId),
        events: roundKills
          .filter((kill) => kill.killerSteamId === player.steamId || kill.victimSteamId === player.steamId)
          .toSorted((killA, killB) => killA.tick - killB.tick),
        damage,
        isOpeningKill: openingKill?.killerSteamId === player.steamId,
        isOpeningDeath: openingKill?.victimSteamId === player.steamId,
        clutch: match.clutches.find((clutch) => {
          return clutch.roundNumber === round.number && clutch.clutcherSteamId === player.steamId;
        }),
        hasPlantedBomb: match.bombsPlanted.some((bombPlanted) => {
          return (
            bombPlanted.roundNumber === round.number &&
            bombPlanted.planterSteamId === player.steamId &&
            !bombPlanted.isPlanterControllingBot
          );
        }),
        hasDefusedBomb: match.bombsDefused.some((bombDefused) => {
          return (
            bombDefused.roundNumber === round.number &&
            bombDefused.defuserSteamId === player.steamId &&
            !bombDefused.isDefuserControllingBot
          );
        }),
        hasRescuedHostage: match.hostagesRescued.some((hostageRescued) => {
          return (
            hostageRescued.roundNumber === round.number &&
            hostageRescued.playerSteamId === player.steamId &&
            !hostageRescued.isPlayerControllingBot
          );
        }),
      };
    });
}
