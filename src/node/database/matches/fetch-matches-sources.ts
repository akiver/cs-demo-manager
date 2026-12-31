import type { DemoSource } from 'csdm/common/types/counter-strike';
import { db } from 'csdm/node/database/database';

export async function fetchMatchesSources(): Promise<DemoSource[]> {
  const rows = await db
    .selectFrom('matches')
    .innerJoin('demos', 'demos.checksum', 'matches.checksum')
    .select('demos.source')
    .distinct()
    .execute();

  return rows.map((row) => row.source);
}
