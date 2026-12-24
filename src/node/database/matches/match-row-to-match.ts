import type { Match } from 'csdm/common/types/match';
import type { MatchRow } from 'csdm/node/database/matches/match-table';
import { fetchChecksumTagIds } from '../tags/fetch-checksum-tag-ids';
import type { Team } from '../../../common/types/team';
import type { CollateralKillPerMatch } from './fetch-collateral-kill-count-per-match';
import type { DemoRow } from '../demos/demo-table';

export async function matchRowToMatch(
  row: DemoRow & MatchRow,
  teamA: Team,
  teamB: Team,
  collateralKillCountPerMatch: CollateralKillPerMatch,
  comment: string | null,
): Promise<Match> {
  const tagIds = await fetchChecksumTagIds(row.checksum);
  return {
    checksum: row.checksum,
    demoFilePath: row.demo_path,
    game: row.game,
    name: row.name,
    source: row.source,
    type: row.type,
    mapName: row.map_name,
    clientName: row.client_name,
    networkProtocol: row.network_protocol,
    serverName: row.server_name,
    tickCount: row.tick_count,
    date: row.date.toISOString(),
    killCount: row.kill_count,
    assistCount: row.assist_count,
    deathCount: row.death_count,
    collateralKillCount: collateralKillCountPerMatch[row.checksum] ?? 0,
    duration: row.duration,
    analyzeDate: row.analyze_date.toISOString(),
    shotCount: row.shot_count,
    winnerName: row.winner_name,
    winnerSide: row.winner_side,
    frameRate: row.framerate,
    tickrate: row.tickrate > 0 ? row.tickrate : 64, // The tickrate may be unknown (0) for some demos.
    gameMode: row.game_mode_str,
    isRanked: row.is_ranked,
    maxRounds: row.max_rounds,
    shareCode: row.share_code ?? '',
    hasVacLiveBan: row.has_vac_live_ban,
    mapGeometryChecksum: row.map_geometry_checksum,
    teamA,
    teamB,
    blinds: [],
    bombsDefused: [],
    bombsPlanted: [],
    bombsExploded: [],
    hostagesRescued: [],
    chatMessages: [],
    clutches: [],
    damages: [],
    kills: [],
    players: [],
    playersEconomies: [],
    grenadeBuys: [],
    grenadePositions: [],
    playerPositions: [],
    chickenPositions: [],
    chickenDeaths: [],
    teamsEconomyStats: [],
    rounds: [],
    shots: [],
    comment: comment ?? '',
    tagIds,
  };
}
