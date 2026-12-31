import { expressionBuilder } from 'kysely';
import type { Database } from 'csdm/node/database/schema';

export function hasBannedPlayers() {
  const eb = expressionBuilder<Database, 'matches'>();

  return eb(
    'matches.checksum',
    'in',
    eb.selectFrom('player_ban_per_match').select('match_checksum').where('player_ban_count', '>', 0),
  );
}
