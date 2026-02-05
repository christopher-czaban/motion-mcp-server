import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import { log } from './log.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '.data');
const DB_PATH = path.join(DATA_DIR, 'motion_api_ratelimit.sqlite');

log('debug', `Data directory path: ${DATA_DIR}`);
log('debug', `Database file path: ${DB_PATH}`);

// Ensure data directory exists
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    log('info', `Created data directory: ${DATA_DIR}`);
  }
} catch (error) {
  log('error', `Error creating data directory ${DATA_DIR}:`, error);
}

let db: Database.Database;
try {
  db = new Database(DB_PATH);
  log('info', 'Database connection opened.');

  db.pragma('journal_mode = WAL');

  // Drop the old table that used timestamp_ms as PRIMARY KEY (collision-prone).
  // This table only holds ephemeral rate-limit data, so dropping is safe.
  db.exec('DROP TABLE IF EXISTS api_call_timestamps');

  // Recreate with autoincrement PK and indexed timestamp column
  db.exec(`
    CREATE TABLE IF NOT EXISTS api_call_timestamps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp_ms INTEGER NOT NULL
    )
  `);
  db.exec('CREATE INDEX IF NOT EXISTS idx_timestamp_ms ON api_call_timestamps(timestamp_ms)');
  log('info', "Table 'api_call_timestamps' ensured.");

} catch (error) {
  log('error', `Error initializing database at ${DB_PATH}:`, error);
  throw error;
}

export default db;
