const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', authMiddleware, (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const totalToday = db.prepare('SELECT COUNT(*) as c FROM tokens WHERE token_date = ?').get(today).c;
  const waitingNow = db.prepare("SELECT COUNT(*) as c FROM tokens WHERE token_date = ? AND status = 'Waiting'").get(today).c;
  const inConsultation = db.prepare("SELECT COUNT(*) as c FROM tokens WHERE token_date = ? AND status = 'In Consultation'").get(today).c;
  const checkedToday = db.prepare("SELECT COUNT(*) as c FROM tokens WHERE token_date = ? AND status = 'Checked'").get(today).c;
  const feeToday = db.prepare("SELECT COALESCE(SUM(fee_amount), 0) as s FROM tokens WHERE token_date = ? AND payment_status = 'Paid' AND status != 'Cancelled'").get(today).s;
  const totalPatients = db.prepare('SELECT COUNT(*) as c FROM patients').get().c;
  const pendingReferrals = db.prepare("SELECT COUNT(*) as c FROM referrals WHERE status = 'Pending'").get().c;

  const doctors = db.prepare(`
    SELECT d.*, dc.name as category_name,
      (SELECT COUNT(*) FROM tokens t WHERE t.doctor_id = d.id AND t.token_date = ? AND t.status = 'Waiting') as waiting_count,
      (SELECT COUNT(*) FROM tokens t WHERE t.doctor_id = d.id AND t.token_date = ? AND t.status = 'Checked') as checked_count
    FROM doctors d
    LEFT JOIN doctor_categories dc ON d.category_id = dc.id
    ORDER BY d.id ASC
  `).all(today, today);

  const recentTokens = db.prepare(`
    SELECT t.*, p.name as patient_name, p.mr_no, d.name as doctor_name, d.code as doctor_code
    FROM tokens t
    JOIN patients p ON t.patient_id = p.id
    JOIN doctors d ON t.doctor_id = d.id
    WHERE t.token_date = ?
    ORDER BY t.id DESC LIMIT 8
  `).all(today);

  res.json({
    kpis: { totalToday, waitingNow, inConsultation, checkedToday, feeToday, totalPatients, pendingReferrals },
    doctors,
    recentTokens
  });
});

router.get('/doctor-opd', authMiddleware, (req, res) => {
  const { start_date, end_date } = req.query;
  const start = start_date || new Date().toISOString().slice(0, 10);
  const end = end_date || start;
  const rows = db.prepare(`
    SELECT d.id, d.name, d.code, d.room_no, dc.name as category_name,
      COUNT(t.id) as total_tokens,
      SUM(CASE WHEN t.status = 'Checked' THEN 1 ELSE 0 END) as checked_count,
      SUM(CASE WHEN t.status = 'Waiting' THEN 1 ELSE 0 END) as waiting_count,
      SUM(CASE WHEN t.status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled_count,
      COALESCE(SUM(CASE WHEN t.payment_status = 'Paid' AND t.status != 'Cancelled' THEN t.fee_amount ELSE 0 END), 0) as total_fee
    FROM doctors d
    LEFT JOIN doctor_categories dc ON d.category_id = dc.id
    LEFT JOIN tokens t ON d.id = t.doctor_id AND t.token_date >= ? AND t.token_date <= ?
    GROUP BY d.id
    ORDER BY total_tokens DESC
  `).all(start, end);
  res.json(rows);
});

router.get('/fee-collection', authMiddleware, (req, res) => {
  const { start_date, end_date } = req.query;
  const start = start_date || new Date().toISOString().slice(0, 10);
  const end = end_date || start;
  const rows = db.prepare(`
    SELECT t.token_date, COUNT(t.id) as token_count,
      SUM(CASE WHEN t.status != 'Cancelled' AND t.payment_status = 'Paid' THEN t.fee_amount ELSE 0 END) as collected_fee,
      SUM(CASE WHEN t.payment_status = 'Waived' THEN 1 ELSE 0 END) as waived_count
    FROM tokens t
    WHERE t.token_date >= ? AND t.token_date <= ?
    GROUP BY t.token_date
    ORDER BY t.token_date DESC
  `).all(start, end);
  res.json(rows);
});

module.exports = router;
