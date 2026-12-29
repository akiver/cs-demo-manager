import { sql } from 'kysely';
import { db } from 'csdm/node/database/database';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';
import { TeamNumber, WeaponName } from 'csdm/common/types/counter-strike';

export type PlayerOpeningDuelsStats = {
  successPercentage: number | null;
  tradePercentage: number | null;
  bestWeapon: WeaponName;
};

type PlayerOpeningDuelsStatsPerSide = Record<'ct' | 't' | 'all', PlayerOpeningDuelsStats>;

export async function fetchPlayerOpeningDuelsStats(
  steamId: string,
  filters?: MatchFilters,
): Promise<PlayerOpeningDuelsStatsPerSide> {
  const query = db
    .with('opening_kills', (db) => {
      let subQuery = db
        .selectFrom('kills')
        .distinctOn(['kills.match_checksum', 'kills.round_number'])
        .select([
          'kills.id',
          'kills.weapon_name',
          'kills.killer_steam_id',
          'kills.killer_side',
          'kills.victim_steam_id',
          'kills.victim_side',
          'kills.is_trade_death',
        ])
        .innerJoin('matches', 'matches.checksum', 'kills.match_checksum')
        .innerJoin('demos', 'demos.checksum', 'matches.checksum')
        .where('kills.match_checksum', 'in', (eb) => {
          return eb.selectFrom('players').select('players.match_checksum').where('players.steam_id', '=', steamId);
        })
        .where('kills.killer_side', '!=', TeamNumber.UNASSIGNED)
        .whereRef('kills.killer_side', '!=', 'kills.victim_side')
        .where('kills.is_killer_controlling_bot', '=', false)
        .orderBy('kills.match_checksum')
        .orderBy('kills.round_number')
        .orderBy('kills.tick')
        .orderBy('kills.id');

      if (filters) {
        subQuery = applyMatchFilters(subQuery, filters);
      }

      return subQuery;
    })
    .with('opening_duels', (db) => {
      return db
        .selectFrom('opening_kills')
        .select([
          'id',
          'weapon_name',
          sql<number>`CASE WHEN killer_steam_id = ${steamId} THEN 1 ELSE 0 END`.as('is_success'),
          sql<number>`CASE WHEN victim_steam_id = ${steamId} AND is_trade_death = true THEN 1 ELSE 0 END`.as(
            'is_traded',
          ),
          sql<number>`CASE WHEN killer_steam_id = ${steamId} THEN killer_side ELSE victim_side END`.as('player_side'),
        ])
        .where(({ eb, or }) => {
          return or([eb('killer_steam_id', '=', steamId), eb('victim_steam_id', '=', steamId)]);
        });
    })
    .with('weapon_stats', (db) => {
      return db
        .selectFrom('opening_duels')
        .select(({ fn }) => {
          return [
            'player_side',
            'weapon_name',
            fn.count('id').as('weapon_kills'),
            sql`ROW_NUMBER() OVER (PARTITION BY player_side ORDER BY COUNT(*) DESC)`.as('rn'),
          ];
        })
        .where('is_success', '=', 1)
        .groupBy(['player_side', 'weapon_name']);
    })
    .selectFrom(['opening_duels'])
    .select([
      'opening_duels.player_side',
      sql<number>`ROUND(SUM(is_success)::numeric / COUNT(*) * 100)`.as('success_percentage'),
      sql<number | null>`ROUND(SUM(is_traded)::numeric / NULLIF(COUNT(*) - SUM(is_success), 0) * 100)`.as(
        'trade_percentage',
      ),
    ])
    .leftJoin('weapon_stats', 'weapon_stats.player_side', 'opening_duels.player_side')
    .select([sql`MAX(CASE WHEN weapon_stats.rn = 1 THEN weapon_stats.weapon_name END)`.as('best_weapon')])
    .groupBy(['opening_duels.player_side'])
    .unionAll((eb) => {
      return eb
        .selectFrom('opening_duels')
        .select([
          sql<number>`0`.as('player_side'),
          sql<number>`ROUND(SUM(is_success)::numeric / COUNT(*) * 100)`.as('success_percentage'),
          sql<number | null>`ROUND(SUM(is_traded)::numeric / NULLIF(COUNT(*) - SUM(is_success), 0) * 100)`.as(
            'trade_percentage',
          ),
          eb
            .selectFrom('opening_duels')
            .select('weapon_name')
            .where('is_success', '=', 1)
            .groupBy('weapon_name')
            .orderBy(eb.fn.countAll(), 'desc')
            .limit(1)
            .as('best_weapon'),
        ]);
    });

  const rows = await query.execute();

  const buildTeamResult = (team: TeamNumber): PlayerOpeningDuelsStats => {
    const row = rows.find((row) => row.player_side === team);

    return {
      successPercentage: row?.success_percentage ?? null,
      tradePercentage: row?.trade_percentage ?? null,
      bestWeapon: (row?.best_weapon ?? WeaponName.Unknown) as WeaponName,
    };
  };

  return {
    ct: buildTeamResult(TeamNumber.CT),
    t: buildTeamResult(TeamNumber.T),
    all: buildTeamResult(TeamNumber.UNASSIGNED),
  };
}
