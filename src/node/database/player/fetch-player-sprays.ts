import { db } from 'csdm/node/database/database';
import { analyzeSprays, type Spray, type SprayAnalysisMatch } from 'csdm/common/spray-control/analyze-sprays';
import { averageSprays, type WeaponAverageSpray } from 'csdm/common/spray-control/average-sprays';
import { getSprayWeaponNames } from 'csdm/common/spray-control/spray-weapons';
import { applyMatchFilters, type MatchFilters } from '../match/apply-match-filters';

function buildMatchChecksumsQuery(filters: MatchFilters) {
  const query = db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select('matches.checksum')
    .where('demos.tickrate', '>', 0); // Shots can't be timed without the tickrate.

  return applyMatchFilters(query, filters) as typeof query;
}

export async function fetchPlayerSprays(steamId: string, filters: MatchFilters): Promise<WeaponAverageSpray[]> {
  const [shotRows, killRows] = await Promise.all([
    db
      .selectFrom('shots')
      .innerJoin('demos', 'demos.checksum', 'shots.match_checksum')
      .select([
        'shots.match_checksum',
        'demos.game',
        'demos.tickrate',
        'shots.tick',
        'shots.round_number',
        'shots.weapon_name',
        'shots.weapon_id',
        'shots.player_name',
        'shots.player_steam_id',
        'shots.player_yaw',
        'shots.player_pitch',
        'shots.recoil_index',
        'shots.fire_mode',
      ])
      .where('shots.player_steam_id', '=', steamId)
      .where('shots.is_player_controlling_bot', '=', false)
      .where('shots.fire_mode', '>=', 0) // -1 when the demo was analyzed before the analyzer recorded it
      .where('shots.weapon_name', 'in', getSprayWeaponNames())
      .where('shots.match_checksum', 'in', buildMatchChecksumsQuery(filters))
      .execute(),
    db
      .selectFrom('kills')
      .select(['match_checksum', 'tick', 'killer_steam_id'])
      .where('killer_steam_id', '=', steamId)
      .where('match_checksum', 'in', buildMatchChecksumsQuery(filters))
      .execute(),
  ]);

  // A weapon ID is unique only in its match, the sprays are rebuilt match by match.
  const matches = new Map<string, SprayAnalysisMatch>();
  for (const row of shotRows) {
    let match = matches.get(row.match_checksum);
    if (match === undefined) {
      match = { game: row.game, tickrate: row.tickrate, shots: [], kills: [] };
      matches.set(row.match_checksum, match);
    }
    match.shots.push({
      tick: row.tick,
      roundNumber: row.round_number,
      weaponName: row.weapon_name,
      weaponId: row.weapon_id,
      playerName: row.player_name,
      playerSteamId: row.player_steam_id,
      playerYaw: row.player_yaw,
      playerPitch: row.player_pitch,
      recoilIndex: row.recoil_index,
      fireMode: row.fire_mode,
    });
  }

  for (const row of killRows) {
    matches.get(row.match_checksum)?.kills.push({ killerSteamId: row.killer_steam_id, tick: row.tick });
  }

  const sprays: Spray[] = [];
  for (const match of matches.values()) {
    sprays.push(...analyzeSprays(match));
  }

  return averageSprays(sprays);
}
