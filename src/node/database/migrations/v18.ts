import type { Migration } from './migration';

const v18: Migration = {
  schemaVersion: 18,
  run: async (transaction) => {
    await transaction.schema
      .alterTable('shots')
      .addColumn('fire_mode', 'int2', (col) => col.notNull().defaultTo(-1))
      .execute();
  },
};

export default v18;
