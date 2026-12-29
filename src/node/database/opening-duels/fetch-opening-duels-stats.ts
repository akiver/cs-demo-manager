import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { TeamNumber, WeaponName } from 'csdm/common/types/counter-strike';
import type { OpeningDuelsStats } from 'csdm/common/types/opening-duels-stats';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';

type Column = 'steam_id' | 'team_name';

export async function fetchOpeningDuelsStats(
  column: Column,
  value: string,
  filters?: MatchFilters,
): Promise<OpeningDuelsStats> {
  const killerColumn = `killer_${column}` as const;
  const victimColumn = `victim_${column}` as const;

  const row = await db
    .with('opening_kills', (db) => {
      let query = db
        .selectFrom('kills')
        .distinctOn(['kills.match_checksum', 'kills.round_number'])
        .select([
          'kills.weapon_name',
          'kills.killer_steam_id',
          'kills.killer_team_name',
          'kills.victim_steam_id',
          'kills.victim_team_name',
          'kills.is_trade_death',
        ])
        .innerJoin('matches', 'matches.checksum', 'kills.match_checksum')
        .innerJoin('demos', 'demos.checksum', 'matches.checksum')
        .where('kills.match_checksum', 'in', (eb) => {
          return eb.selectFrom('players').select('players.match_checksum').where(`players.${column}`, '=', value);
        })
        .where('kills.killer_side', '!=', TeamNumber.UNASSIGNED)
        .whereRef('kills.killer_side', '!=', 'kills.victim_side')
        .where('kills.is_killer_controlling_bot', '=', false)
        .orderBy('kills.match_checksum')
        .orderBy('kills.round_number')
        .orderBy('kills.tick')
        .orderBy('kills.id');

      if (filters) {
        query = applyMatchFilters(query, filters);
      }

      return query;
    })
    .with('opening_duels', (db) => {
      return db
        .selectFrom('opening_kills')
        .select((eb) => [
          'weapon_name',
          'is_trade_death',
          eb(killerColumn, '=', value).as('is_won'),
          eb(victimColumn, '=', value).as('is_lost'),
        ])
        .where((eb) => eb.or([eb(killerColumn, '=', value), eb(victimColumn, '=', value)]));
    })
    .selectFrom('opening_duels')
    .select((eb) => [
      sql<number | null>`ROUND(COUNT(*) FILTER (WHERE is_won)::numeric / NULLIF(COUNT(*), 0) * 100)`.as(
        'successPercentage',
      ),
      sql<
        number | null
      >`ROUND(COUNT(*) FILTER (WHERE is_lost AND is_trade_death)::numeric / NULLIF(COUNT(*) FILTER (WHERE is_lost), 0) * 100)`.as(
        'tradePercentage',
      ),
      eb
        .selectFrom('opening_duels')
        .select('weapon_name')
        .where('is_won', '=', true)
        .groupBy('weapon_name')
        .orderBy(eb.fn.countAll(), 'desc')
        .limit(1)
        .as('bestWeapon'),
    ])
    .executeTakeFirstOrThrow();

  return {
    successPercentage: row.successPercentage,
    tradePercentage: row.tradePercentage,
    bestWeapon: row.bestWeapon ?? WeaponName.Unknown,
  };
}
