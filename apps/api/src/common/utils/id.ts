import { uuidv7 } from 'uuidv7';

/**
 * Generates a time-ordered UUIDv7 primary key to avoid B-Tree fragmentation in PostgreSQL.
 */
export function generateId(): string {
  return uuidv7();
}
