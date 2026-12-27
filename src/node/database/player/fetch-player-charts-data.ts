import { sql } from 'kysely';
import type { PlayerChartsData } from 'csdm/common/types/charts/player-charts-data';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';

export async function fetchPlayerChartsData(steamId: string, filters: MatchFilters): Promise<PlayerChartsData[]> {
  let query = db
    .selectFrom('players')
    .select([
      'headshot_percentage as headshotPercentage',
      'average_damage_per_round as averageDamagePerRound',
      'kill_death_ratio as killDeathRatio',
      'players.kill_count as killCount',
      'players.death_count as deathCount',
      'hltv_rating_2 as hltvRating2',
      'kast',
      'average_kill_per_round as averageKillsPerRound',
      'average_death_per_round as averageDeathsPerRound',
      'utility_damage_per_round as averageUtilityDamagePerRound',
    ])
    .innerJoin('matches', 'matches.checksum', 'players.match_checksum')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select(sql<string>`to_char(demos.date, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`.as('matchDate'))
    .leftJoin('clutches', function (qb) {
      return qb
        .onRef('clutches.match_checksum', '=', 'players.match_checksum')
        .onRef('players.steam_id', '=', 'clutches.clutcher_steam_id');
    })
    .select([
      sql<number>`ROUND(COUNT(clutches.id) FILTER (WHERE clutches.won = TRUE) * 100.0 / GREATEST(COUNT(clutches.id), 1), 1)::numeric`.as(
        'clutchWonPercentage',
      ),
    ])
    .where('steam_id', '=', steamId)
    .groupBy(['players.id', 'demos.date'])
    .orderBy('date', 'asc');

  query = applyMatchFilters(query, filters);

  const data: PlayerChartsData[] = await query.execute();

  return data;
}
