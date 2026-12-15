const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  res.json(db.prepare('SELECT * FROM staff ORDER BY id ASC').all());
});

router.post('/', authMiddleware, (req, res) => {
  const { name, role, phone, cnic, shift, salary, joining_date, is_active } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'Name and role are required' });
  const info = db.prepare(`
    INSERT INTO staff (name, role, phone, cnic, shift, salary, joining_date, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    name, role, phone || '', cnic || '',
    shift || 'Morning (08:00 AM - 04:00 PM)',
    Number(salary || 0),
    joining_date || new Date().toISOString().slice(0, 10),
    is_active !== undefined ? (is_active ? 1 : 0) : 1
  );
  res.status(201).json(db.prepare('SELECT * FROM staff WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id', authMiddleware, (req, res) => {
  const { name, role, phone, cnic, shift, salary, joining_date, is_active } = req.body;
  db.prepare(`
    UPDATE staff SET name = ?, role = ?, phone = ?, cnic = ?, shift = ?, salary = ?, joining_date = ?, is_active = ?
    WHERE id = ?
  `).run(name, role, phone || '', cnic || '', shift || '', Number(salary || 0), joining_date || '', is_active ? 1 : 0, req.params.id);
  res.json(db.prepare('SELECT * FROM staff WHERE id = ?').get(req.params.id));
});

router.delete('/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM staff WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
