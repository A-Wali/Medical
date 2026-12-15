const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'clinic.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize schema
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

// Ensure default clinic_settings row exists
const settingsRow = db.prepare('SELECT id FROM clinic_settings WHERE id = 1').get();
if (!settingsRow) {
  db.prepare('INSERT INTO clinic_settings (id) VALUES (1)').run();
}

module.exports = db;
