const fs = require('fs');
const path = require('path');
const archiver = require('archiver');
const AdmZip = require('adm-zip');
const db = require('../db');

const BACKUPS_DIR = path.join(__dirname, '..', 'backups');
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
const DB_PATH = path.join(__dirname, '..', 'clinic.db');

if (!fs.existsSync(BACKUPS_DIR)) fs.mkdirSync(BACKUPS_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

async function createBackup(backupType = 'manual') {
  const stamp = formatTimestamp();
  const tempDbPath = path.join(BACKUPS_DIR, `temp-clinic-${stamp}.db`);
  const zipName = `clinic-backup-${stamp}.zip`;
  const zipPath = path.join(BACKUPS_DIR, zipName);

  // Use better-sqlite3 native online backup API
  await db.backup(tempDbPath);

  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', resolve);
    archive.on('error', reject);

    archive.pipe(output);
    archive.file(tempDbPath, { name: 'clinic.db' });
    if (fs.existsSync(UPLOADS_DIR)) {
      archive.directory(UPLOADS_DIR, 'uploads');
    }
    archive.finalize();
  });

  if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);

  const stats = fs.statSync(zipPath);
  const info = db.prepare(`
    INSERT INTO backup_logs (file_name, file_path, size_bytes, backup_type, gdrive_status)
    VALUES (?, ?, ?, ?, 'Pending Sync')
  `).run(zipName, zipPath, stats.size, backupType);

  // Enforce 30-day retention
  cleanupOldBackups(30);

  return db.prepare('SELECT * FROM backup_logs WHERE id = ?').get(info.lastInsertRowid);
}

function cleanupOldBackups(days = 30) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const files = fs.readdirSync(BACKUPS_DIR);
  for (const file of files) {
    if (!file.endsWith('.zip')) continue;
    const fullPath = path.join(BACKUPS_DIR, file);
    const stat = fs.statSync(fullPath);
    if (stat.mtimeMs < cutoff) {
      fs.unlinkSync(fullPath);
      db.prepare('DELETE FROM backup_logs WHERE file_name = ?').run(file);
    }
  }
}

function restoreBackupFromZip(zipFilePath) {
  const zip = new AdmZip(zipFilePath);
  const entries = zip.getEntries();
  const hasDb = entries.some((e) => e.entryName === 'clinic.db');
  if (!hasDb) {
    throw new Error('Invalid backup archive: clinic.db not found');
  }
  const restoreTempDir = path.join(BACKUPS_DIR, 'restore_temp');
  if (fs.existsSync(restoreTempDir)) fs.rmSync(restoreTempDir, { recursive: true, force: true });
  zip.extractAllTo(restoreTempDir, true);

  const extractedDb = path.join(restoreTempDir, 'clinic.db');
  fs.copyFileSync(extractedDb, DB_PATH);

  const extractedUploads = path.join(restoreTempDir, 'uploads');
  if (fs.existsSync(extractedUploads)) {
    fs.cpSync(extractedUploads, UPLOADS_DIR, { recursive: true });
  }
  fs.rmSync(restoreTempDir, { recursive: true, force: true });
  return true;
}

module.exports = { createBackup, restoreBackupFromZip, BACKUPS_DIR, UPLOADS_DIR };
