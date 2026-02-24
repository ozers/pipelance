import { pgTable, uuid, varchar, timestamp, jsonb, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { profiles } from './profiles';
import { clients } from './clients';

export const actionItems = pgTable('action_items', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  type: varchar('type', { length: 30 }).notNull(),
  status: varchar('status', { length: 20 }).default('pending'),
  urgency: varchar('urgency', { length: 10 }).default('medium'),
  suggestion: jsonb('suggestion').notNull(),
  aiProvider: varchar('ai_provider', { length: 20 }),
  aiModel: varchar('ai_model', { length: 50 }),
  acceptedAt: timestamp('accepted_at', { withTimezone: true }),
  dismissedAt: timestamp('dismissed_at', { withTimezone: true }),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).default(sql`now()`),
}, (table) => [
  index('idx_actions_user_pending').on(table.userId, table.status),
]);

export type ActionItem = typeof actionItems.$inferSelect;
export type NewActionItem = typeof actionItems.$inferInsert;
