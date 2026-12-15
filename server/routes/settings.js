const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

const router = express.Router();

const logoDir = path.join(__dirname, '..', 'uploads', 'logo');
if (!fs.existsSync(logoDir)) fs.mkdirSync(logoDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, logoDir),
  filename: (req, file, cb) => cb(null, `clinic-logo-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

router.get('/', (req, res) => {
  const settings = db.prepare('SELECT * FROM clinic_settings WHERE id = 1').get();
  res.json(settings);
});

router.put('/', authMiddleware, requireRole('Super Admin'), (req, res) => {
  const {
    clinic_name, tagline, address, phone, email, currency,
    slip_header_note, slip_footer_note, show_doctor_fee_on_slip, show_vitals_on_rx,
    auto_backup_enabled, auto_backup_time, gdrive_connected, gdrive_email
  } = req.body;

  db.prepare(`
    UPDATE clinic_settings SET
      clinic_name = ?, tagline = ?, address = ?, phone = ?, email = ?, currency = ?,
      slip_header_note = ?, slip_footer_note = ?, show_doctor_fee_on_slip = ?, show_vitals_on_rx = ?,
      auto_backup_enabled = ?, auto_backup_time = ?, gdrive_connected = ?, gdrive_email = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run(
    clinic_name || 'GreenCare Clinic & OPD',
    tagline || '',
    address || '',
    phone || '',
    email || '',
    currency || 'Rs.',
    slip_header_note || '',
    slip_footer_note || '',
    show_doctor_fee_on_slip ? 1 : 0,
    show_vitals_on_rx ? 1 : 0,
    auto_backup_enabled ? 1 : 0,
    auto_backup_time || '23:00',
    gdrive_connected ? 1 : 0,
    gdrive_email || ''
  );

  res.json(db.prepare('SELECT * FROM clinic_settings WHERE id = 1').get());
});

router.post('/logo', authMiddleware, requireRole('Super Admin'), upload.single('logo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Logo file is required' });
  const logoUrl = `/uploads/logo/${req.file.filename}`;
  db.prepare('UPDATE clinic_settings SET logo_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1').run(logoUrl);
  res.json({ logo_url: logoUrl });
});

router.post('/logo/reset', authMiddleware, (req, res) => {
  db.prepare("UPDATE clinic_settings SET logo_url = '', updated_at = CURRENT_TIMESTAMP WHERE id = 1").run();
  res.json({ logo_url: '' });
});

// Users & RBAC Management
router.get('/users', authMiddleware, requireRole('Super Admin'), (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, doctor_id, permissions_json, is_active, created_at FROM users ORDER BY id ASC').all();
  res.json(users.map(u => ({ ...u, permissions: JSON.parse(u.permissions_json || '{}') })));
});

router.post('/users', authMiddleware, requireRole('Super Admin'), (req, res) => {
  const { name, email, password, role, doctor_id, permissions } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' });
  try {
    const hash = bcrypt.hashSync(password, 10);
    const info = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, doctor_id, permissions_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, email.trim().toLowerCase(), hash, role || 'Receptionist', doctor_id || null, JSON.stringify(permissions || {}));
    const user = db.prepare('SELECT id, name, email, role, doctor_id, permissions_json, is_active FROM users WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ...user, permissions: JSON.parse(user.permissions_json || '{}') });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/users/:id', authMiddleware, requireRole('Super Admin'), (req, res) => {
  const { name, role, doctor_id, permissions, is_active, password } = req.body;
  if (password && password.trim()) {
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.params.id);
  }
  db.prepare(`
    UPDATE users SET name = ?, role = ?, doctor_id = ?, permissions_json = ?, is_active = ?
    WHERE id = ?
  `).run(name, role, doctor_id || null, JSON.stringify(permissions || {}), is_active ? 1 : 0, req.params.id);
  const user = db.prepare('SELECT id, name, email, role, doctor_id, permissions_json, is_active FROM users WHERE id = ?').get(req.params.id);
  res.json({ ...user, permissions: JSON.parse(user.permissions_json || '{}') });
});

module.exports = router;
