const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT r.*, p.name as patient_name, p.mr_no, p.phone as patient_phone, p.age as patient_age, p.gender as patient_gender,
           d.name as doctor_name, d.qualification as doctor_qualification
    FROM referrals r
    JOIN patients p ON r.patient_id = p.id
    JOIN doctors d ON r.doctor_id = d.id
    ORDER BY r.created_at DESC
  `).all();
  res.json(rows);
});

router.post('/', authMiddleware, (req, res) => {
  const { patient_id, doctor_id, token_id, referral_type, referred_to, reason, urgency } = req.body;
  if (!patient_id || !doctor_id || !referred_to) {
    return res.status(400).json({ error: 'Patient, Doctor, and Referred To are required' });
  }
  const info = db.prepare(`
    INSERT INTO referrals (patient_id, doctor_id, token_id, referral_type, referred_to, reason, urgency, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
  `).run(patient_id, doctor_id, token_id || null, referral_type || 'Lab', referred_to, reason || '', urgency || 'Routine');

  const created = db.prepare(`
    SELECT r.*, p.name as patient_name, p.mr_no, p.phone as patient_phone, p.age as patient_age, p.gender as patient_gender,
           d.name as doctor_name, d.qualification as doctor_qualification
    FROM referrals r
    JOIN patients p ON r.patient_id = p.id
    JOIN doctors d ON r.doctor_id = d.id
    WHERE r.id = ?
  `).get(info.lastInsertRowid);
  res.status(201).json(created);
});

router.patch('/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE referrals SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

module.exports = router;
