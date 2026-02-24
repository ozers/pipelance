import { pgTable, uuid, varchar, text, numeric, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { profiles } from './profiles';

export const clients = pgTable('clients', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  company: varchar('company', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  industry: varchar('industry', { length: 100 }),
  avatarUrl: text('avatar_url'),
  stage: varchar('stage', { length: 20 }).default('lead'),
  stageChangedAt: timestamp('stage_changed_at', { withTimezone: true }).default(sql`now()`),
  tone: varchar('tone', { length: 20 }).default('professional'),
  lastContactAt: timestamp('last_contact_at', { withTimezone: true }).default(sql`now()`),
  lastMessageSummary: text('last_message_summary'),
  silenceThresholdDays: integer('silence_threshold_days'),
  totalRevenue: numeric('total_revenue', { precision: 12, scale: 2 }).default('0'),
  lifetimeValue: numeric('lifetime_value', { precision: 12, scale: 2 }).default('0'),
  tags: text('tags').array().default(sql`'{}'::text[]`),
  notesCount: integer('notes_count').default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).default(sql`now()`),
  updatedAt: timestamp('updated_at', { withTimezone: true }).default(sql`now()`),
}, (table) => [
  index('idx_clients_user_id').on(table.userId),
  index('idx_clients_stage').on(table.userId, table.stage),
  index('idx_clients_last_contact').on(table.userId, table.lastContactAt),
]);

export type Client = typeof clients.$inferSelect;
export type NewClient = typeof clients.$inferInsert;
