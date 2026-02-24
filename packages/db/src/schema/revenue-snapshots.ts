import { pgTable, uuid, varchar, numeric, integer, timestamp, index, unique } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { profiles } from './profiles';

export const revenueSnapshots = pgTable('revenue_snapshots', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  period: varchar('period', { length: 7 }).notNull(),
  total: numeric('total', { precision: 12, scale: 2 }).default('0'),
  projectCount: integer('project_count').default(0),
  newClients: integer('new_clients').default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).default(sql`now()`),
}, (table) => [
  unique('uq_revenue_user_period').on(table.userId, table.period),
  index('idx_revenue_user').on(table.userId, table.period),
]);

export type RevenueSnapshot = typeof revenueSnapshots.$inferSelect;
export type NewRevenueSnapshot = typeof revenueSnapshots.$inferInsert;
