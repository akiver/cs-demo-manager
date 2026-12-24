import { db } from 'csdm/node/database/database';
import { hostageRescuedRowToHostageRescued } from './hostage-rescued-row-to-hostage-rescued';

export async function fetchHostagesRescued(checksum: string) {
  const rows = await db
    .selectFrom('hostage_rescued')
    .selectAll()
    .where('match_checksum', '=', checksum)
    .orderBy('tick')
    .execute();

  return rows.map(hostageRescuedRowToHostageRescued);
}
