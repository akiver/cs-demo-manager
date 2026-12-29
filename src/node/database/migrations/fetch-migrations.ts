import { db } from '../database';
import { toIsoDate } from 'csdm/node/database/to-iso-date';

export type Migration = { version: number; date: string };

export async function fetchMigrations(limit: number): Promise<Migration[]> {
  const migrations = await db
    .selectFrom('migrations')
    .select(['schema_version as version', (eb) => toIsoDate(eb.ref('run_at')).as('date')])
    .orderBy('run_at', 'desc')
    .limit(limit)
    .execute();

  return migrations;
}
