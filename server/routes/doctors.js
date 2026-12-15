const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Categories
router.get('/categories', authMiddleware, (req, res) => {
  const rows = db.prepare('SELECT * FROM doctor_categories ORDER BY name ASC').all();
  res.json(rows);
});

router.post('/categories', authMiddleware, (req, res) => {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  try {
    const info = db.prepare('INSERT INTO doctor_categories (name, description) VALUES (?, ?)').run(name, description || '');
    res.status(201).json(db.prepare('SELECT * FROM doctor_categories WHERE id = ?').get(info.lastInsertRowid));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/categories/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM doctor_categories WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Doctors
router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT d.*, dc.name as category_name
    FROM doctors d
    LEFT JOIN doctor_categories dc ON d.category_id = dc.id
    ORDER BY d.id ASC
  `).all();
  res.json(rows);
});

router.post('/', authMiddleware, (req, res) => {
  const { name, code, category_id, qualification, phone, room_no, consultation_fee, per_patient_payout, working_days, timing_slot, is_available } = req.body;
  if (!name || !code) return res.status(400).json({ error: 'Doctor name and code are required' });
  try {
    const info = db.prepare(`
      INSERT INTO doctors (name, code, category_id, qualification, phone, room_no, consultation_fee, per_patient_payout, working_days, timing_slot, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      name,
      code.toUpperCase(),
      category_id || null,
      qualification || '',
      phone || '',
      room_no || '',
      Number(consultation_fee || 1000),
      Number(per_patient_payout || 700),
      working_days || 'Mon,Tue,Wed,Thu,Fri,Sat',
      timing_slot || '09:00 AM - 02:00 PM',
      is_available !== undefined ? (is_available ? 1 : 0) : 1
    );
    const created = db.prepare(`
      SELECT d.*, dc.name as category_name FROM doctors d
      LEFT JOIN doctor_categories dc ON d.category_id = dc.id WHERE d.id = ?
    `).get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', authMiddleware, (req, res) => {
  const { name, code, category_id, qualification, phone, room_no, consultation_fee, per_patient_payout, working_days, timing_slot, is_available } = req.body;
  try {
    db.prepare(`
      UPDATE doctors SET
        name = ?, code = ?, category_id = ?, qualification = ?, phone = ?, room_no = ?,
        consultation_fee = ?, per_patient_payout = ?, working_days = ?, timing_slot = ?, is_available = ?
      WHERE id = ?
    `).run(
      name,
      code.toUpperCase(),
      category_id || null,
      qualification || '',
      phone || '',
      room_no || '',
      Number(consultation_fee || 0),
      Number(per_patient_payout || 0),
      working_days || '',
      timing_slot || '',
      is_available ? 1 : 0,
      req.params.id
    );
    const updated = db.prepare(`
      SELECT d.*, dc.name as category_name FROM doctors d
      LEFT JOIN doctor_categories dc ON d.category_id = dc.id WHERE d.id = ?
    `).get(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/availability', authMiddleware, (req, res) => {
  const { is_available } = req.body;
  db.prepare('UPDATE doctors SET is_available = ? WHERE id = ?').run(is_available ? 1 : 0, req.params.id);
  res.json({ success: true, is_available: is_available ? 1 : 0 });
});

router.delete('/:id', authMiddleware, (req, res) => {
  try {
    db.prepare('DELETE FROM doctors WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: 'Cannot delete doctor with existing tokens or records' });
  }
});

module.exports = router;
