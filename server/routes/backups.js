const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');
const { createBackup, restoreBackupFromZip, BACKUPS_DIR } = require('../services/backupService');

const router = express.Router();

const upload = multer({ dest: path.join(BACKUPS_DIR, 'uploads_tmp') });

router.get('/', authMiddleware, (req, res) => {
  const logs = db.prepare('SELECT * FROM backup_logs ORDER BY created_at DESC').all();
  res.json(logs);
});

router.post('/create', authMiddleware, requireRole('Super Admin'), async (req, res) => {
  try {
    const log = await createBackup('manual');
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/download/:id', authMiddleware, (req, res) => {
  const log = db.prepare('SELECT * FROM backup_logs WHERE id = ?').get(req.params.id);
  if (!log || !fs.existsSync(log.file_path)) {
    return res.status(404).json({ error: 'Backup file not found' });
  }
  res.download(log.file_path, log.file_name);
});

router.post('/restore', authMiddleware, requireRole('Super Admin'), upload.single('backup'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Backup zip file is required' });
    restoreBackupFromZip(req.file.path);
    fs.unlinkSync(req.file.path);
    res.json({ success: true, message: 'Backup restored successfully. Please restart server if needed.' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/sync-gdrive/:id', authMiddleware, (req, res) => {
  // Simulated/placeholder sync when offline or OAuth not configured
  const settings = db.prepare('SELECT gdrive_connected FROM clinic_settings WHERE id = 1').get();
  if (!settings || !settings.gdrive_connected) {
    return res.status(400).json({ error: 'Google Drive is not connected in Clinic Settings.' });
  }
  db.prepare("UPDATE backup_logs SET gdrive_status = 'Synced' WHERE id = ?").run(req.params.id);
  res.json({ success: true, gdrive_status: 'Synced' });
});

module.exports = router;
