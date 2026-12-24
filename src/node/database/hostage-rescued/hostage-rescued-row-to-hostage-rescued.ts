import type { HostageRescued } from 'csdm/common/types/hostage-rescued';
import type { HostageRescuedRow } from './hostage-rescued-table';

export function hostageRescuedRowToHostageRescued(row: HostageRescuedRow): HostageRescued {
  return {
    id: row.id,
    matchChecksum: row.match_checksum,
    roundNumber: row.round_number,
    playerSteamId: row.player_steam_id,
    isPlayerControllingBot: row.is_player_controlling_bot,
    hostageEntityId: row.hostage_entity_id,
    tick: row.tick,
    x: row.x,
    y: row.y,
    z: row.z,
  };
}
