const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const rows = db.prepare(`
    SELECT dp.*, d.name as doctor_name, d.code as doctor_code, u.name as paid_by_name
    FROM doctor_payouts dp
    JOIN doctors d ON dp.doctor_id = d.id
    LEFT JOIN users u ON dp.paid_by = u.id
    ORDER BY dp.paid_at DESC
  `).all();
  res.json(rows);
});

router.get('/calculate', authMiddleware, (req, res) => {
  const { doctor_id, period_start, period_end } = req.query;
  if (!doctor_id || !period_start || !period_end) {
    return res.status(400).json({ error: 'doctor_id, period_start, and period_end are required' });
  }
  const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(doctor_id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

  const stats = db.prepare(`
    SELECT COUNT(*) as checked_count, COALESCE(SUM(fee_amount), 0) as total_fees_collected
    FROM tokens
    WHERE doctor_id = ? AND status = 'Checked' AND token_date >= ? AND token_date <= ?
  `).get(doctor_id, period_start, period_end);

  const checkedCount = stats.checked_count || 0;
  const perPatientRate = doctor.per_patient_payout || 0;
  const totalPayout = checkedCount * perPatientRate;

  res.json({
    doctor_id: doctor.id,
    doctor_name: doctor.name,
    doctor_code: doctor.code,
    period_start,
    period_end,
    checked_patients_count: checkedCount,
    total_fees_collected: stats.total_fees_collected || 0,
    per_patient_rate: perPatientRate,
    total_payout: totalPayout
  });
});

router.post('/', authMiddleware, (req, res) => {
  const { doctor_id, period_start, period_end, checked_patients_count, per_patient_rate, total_payout, payment_method, reference_no, notes } = req.body;
  if (!doctor_id || !period_start || !period_end) {
    return res.status(400).json({ error: 'Doctor and period dates are required' });
  }
  const info = db.prepare(`
    INSERT INTO doctor_payouts (doctor_id, period_start, period_end, checked_patients_count, per_patient_rate, total_payout, payment_method, reference_no, notes, paid_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    doctor_id, period_start, period_end,
    Number(checked_patients_count || 0),
    Number(per_patient_rate || 0),
    Number(total_payout || 0),
    payment_method || 'Cash',
    reference_no || '',
    notes || '',
    req.user.id
  );
  const created = db.prepare(`
    SELECT dp.*, d.name as doctor_name, d.code as doctor_code, u.name as paid_by_name
    FROM doctor_payouts dp
    JOIN doctors d ON dp.doctor_id = d.id
    LEFT JOIN users u ON dp.paid_by = u.id
    WHERE dp.id = ?
  `).get(info.lastInsertRowid);
  res.status(201).json(created);
});

module.exports = router;
