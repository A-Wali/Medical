const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Public endpoint for Waiting Area Queue Display (/queue-display)
router.get('/queue-display', (req, res) => {
  const today = req.query.date || new Date().toISOString().slice(0, 10);
  const doctors = db.prepare(`
    SELECT d.id, d.name, d.code, d.room_no, d.is_available, d.timing_slot, dc.name as category_name
    FROM doctors d
    LEFT JOIN doctor_categories dc ON d.category_id = dc.id
    ORDER BY d.id ASC
  `).all();

  const tokens = db.prepare(`
    SELECT t.id, t.doctor_id, t.token_code, t.token_number, t.status, p.name as patient_name, p.mr_no
    FROM tokens t
    JOIN patients p ON t.patient_id = p.id
    WHERE t.token_date = ? AND t.status IN ('Waiting', 'In Consultation')
    ORDER BY t.token_number ASC
  `).all(today);

  const settings = db.prepare('SELECT clinic_name, logo_url, phone FROM clinic_settings WHERE id = 1').get();

  const board = doctors.map(doc => {
    const docTokens = tokens.filter(t => t.doctor_id === doc.id);
    const current = docTokens.find(t => t.status === 'In Consultation') || null;
    const waiting = docTokens.filter(t => t.status === 'Waiting').slice(0, 5);
    return {
      ...doc,
      current_token: current,
      waiting_tokens: waiting,
      waiting_count: docTokens.filter(t => t.status === 'Waiting').length
    };
  });

  res.json({ date: today, settings, board });
});

router.get('/', authMiddleware, (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const doctorId = req.query.doctor_id;
  let sql = `
    SELECT t.*, p.name as patient_name, p.mr_no, p.phone as patient_phone, p.age as patient_age, p.gender as patient_gender, p.allergies as patient_allergies,
           d.name as doctor_name, d.code as doctor_code, d.room_no
    FROM tokens t
    JOIN patients p ON t.patient_id = p.id
    JOIN doctors d ON t.doctor_id = d.id
    WHERE t.token_date = ?
  `;
  const params = [date];
  if (doctorId) {
    sql += ' AND t.doctor_id = ?';
    params.push(doctorId);
  }
  sql += ' ORDER BY t.id DESC';
  res.json(db.prepare(sql).all(...params));
});

router.post('/', authMiddleware, (req, res) => {
  const { doctor_id, patient_id, fee_amount, payment_status, bp, temp, pulse, weight, spo2, notes, token_date } = req.body;
  if (!doctor_id || !patient_id) {
    return res.status(400).json({ error: 'Doctor and Patient are required' });
  }
  const date = token_date || new Date().toISOString().slice(0, 10);
  const doctor = db.prepare('SELECT * FROM doctors WHERE id = ?').get(doctor_id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

  const lastToken = db.prepare('SELECT MAX(token_number) as max_num FROM tokens WHERE doctor_id = ? AND token_date = ?').get(doctor_id, date);
  const nextNum = (lastToken?.max_num || 0) + 1;
  const tokenCode = `${doctor.code}-${String(nextNum).padStart(2, '0')}`;
  const fee = fee_amount !== undefined ? Number(fee_amount) : doctor.consultation_fee;

  const info = db.prepare(`
    INSERT INTO tokens (token_date, doctor_id, patient_id, token_number, token_code, fee_amount, payment_status, status, bp, temp, pulse, weight, spo2, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Waiting', ?, ?, ?, ?, ?, ?)
  `).run(
    date, doctor_id, patient_id, nextNum, tokenCode, fee,
    payment_status || 'Paid', bp || '', temp || '', pulse || '', weight || '', spo2 || '', notes || ''
  );

  // Also update patient's latest vitals
  if (bp || temp || pulse || weight || spo2) {
    db.prepare(`
      UPDATE patients SET
        bp = COALESCE(NULLIF(?, ''), bp),
        temp = COALESCE(NULLIF(?, ''), temp),
        pulse = COALESCE(NULLIF(?, ''), pulse),
        weight = COALESCE(NULLIF(?, ''), weight),
        spo2 = COALESCE(NULLIF(?, ''), spo2)
      WHERE id = ?
    `).run(bp || '', temp || '', pulse || '', weight || '', spo2 || '', patient_id);
  }

  const created = db.prepare(`
    SELECT t.*, p.name as patient_name, p.mr_no, p.phone as patient_phone, p.age as patient_age, p.gender as patient_gender, p.allergies as patient_allergies,
           d.name as doctor_name, d.code as doctor_code, d.room_no
    FROM tokens t
    JOIN patients p ON t.patient_id = p.id
    JOIN doctors d ON t.doctor_id = d.id
    WHERE t.id = ?
  `).get(info.lastInsertRowid);

  res.status(201).json(created);
});

router.patch('/:id/status', authMiddleware, (req, res) => {
  const { status } = req.body;
  const valid = ['Waiting', 'In Consultation', 'Checked', 'Cancelled'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const token = db.prepare('SELECT * FROM tokens WHERE id = ?').get(req.params.id);
  if (!token) return res.status(404).json({ error: 'Token not found' });

  // If moving to In Consultation, set any other In Consultation for same doctor today back to Waiting or keep
  if (status === 'In Consultation') {
    db.prepare(`
      UPDATE tokens SET status = 'Waiting'
      WHERE doctor_id = ? AND token_date = ? AND status = 'In Consultation' AND id != ?
    `).run(token.doctor_id, token.token_date, token.id);
  }

  const checkedAt = status === 'Checked' ? new Date().toISOString() : token.checked_at;
  db.prepare('UPDATE tokens SET status = ?, checked_at = ? WHERE id = ?').run(status, checkedAt, req.params.id);
  res.json({ success: true, status, checked_at: checkedAt });
});

module.exports = router;
