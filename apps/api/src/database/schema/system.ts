import { pgTable, uuid, varchar, jsonb, timestamp } from 'drizzle-orm/pg-core';

/**
 * Foundational Phase 0 table for platform metadata & schema migration verification.
 * Business domain tables (identity, workspace, tasks, finance, etc.) start in Phase 1+.
 */
export const systemMetadata = pgTable('system_metadata', {
  id: uuid('id').primaryKey(),
  key: varchar('key', { length: 64 }).notNull().unique(),
  value: jsonb('value').$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
