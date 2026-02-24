import { pgTable, uuid, varchar, text, numeric, integer, timestamp, jsonb, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { profiles } from './profiles';
import { clients } from './clients';

export const proposals = pgTable('proposals', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id').notNull().references(() => profiles.id, { onDelete: 'cascade' }),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  title: varchar('title', { length: 255 }).notNull(),
  content: jsonb('content').notNull(),
  status: varchar('status', { length: 20 }).default('draft'),
  totalValue: numeric('total_value', { precision: 12, scale: 2 }),
  currency: varchar('currency', { length: 3 }).default('USD'),
  pdfUrl: text('pdf_url'),
  shareToken: varchar('share_token', { length: 64 }).unique(),
  sentAt: timestamp('sent_at', { withTimezone: true }),
  viewedAt: timestamp('viewed_at', { withTimezone: true }),
  respondedAt: timestamp('responded_at', { withTimezone: true }),
  aiProvider: varchar('ai_provider', { length: 20 }),
  aiPromptTokens: integer('ai_prompt_tokens'),
  aiOutputTokens: integer('ai_output_tokens'),
  createdAt: timestamp('created_at', { withTimezone: true }).default(sql`now()`),
  updatedAt: timestamp('updated_at', { withTimezone: true }).default(sql`now()`),
}, (table) => [
  index('idx_proposals_user').on(table.userId, table.status),
  uniqueIndex('idx_proposals_share').on(table.shareToken),
]);

export type Proposal = typeof proposals.$inferSelect;
export type NewProposal = typeof proposals.$inferInsert;
