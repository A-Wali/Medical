const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const { patient_id, doctor_id } = req.query;
  let sql = `
    SELECT pr.*, p.name as patient_name, p.mr_no, p.age as patient_age, p.gender as patient_gender, p.phone as patient_phone, p.allergies as patient_allergies,
           d.name as doctor_name, d.qualification as doctor_qualification, d.code as doctor_code,
           t.token_code, t.bp, t.temp, t.pulse, t.weight, t.spo2
    FROM prescriptions pr
    JOIN patients p ON pr.patient_id = p.id
    JOIN doctors d ON pr.doctor_id = d.id
    LEFT JOIN tokens t ON pr.token_id = t.id
    WHERE 1=1
  `;
  const params = [];
  if (patient_id) { sql += ' AND pr.patient_id = ?'; params.push(patient_id); }
  if (doctor_id) { sql += ' AND pr.doctor_id = ?'; params.push(doctor_id); }
  sql += ' ORDER BY pr.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

router.post('/', authMiddleware, (req, res) => {
  const { token_id, patient_id, doctor_id, complaints, diagnosis, medicines, lab_tests, advice, follow_up_date, mark_checked } = req.body;
  if (!patient_id || !doctor_id) {
    return res.status(400).json({ error: 'Patient and Doctor are required' });
  }
  const medicinesJson = JSON.stringify(Array.isArray(medicines) ? medicines : []);
  const info = db.prepare(`
    INSERT INTO prescriptions (token_id, patient_id, doctor_id, complaints, diagnosis, medicines_json, lab_tests, advice, follow_up_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(token_id || null, patient_id, doctor_id, complaints || '', diagnosis || '', medicinesJson, lab_tests || '', advice || '', follow_up_date || '');

  if (token_id && mark_checked !== false) {
    db.prepare(`UPDATE tokens SET status = 'Checked', checked_at = ? WHERE id = ?`).run(new Date().toISOString(), token_id);
  }

  const created = db.prepare(`
    SELECT pr.*, p.name as patient_name, p.mr_no, p.age as patient_age, p.gender as patient_gender, p.phone as patient_phone, p.allergies as patient_allergies,
           d.name as doctor_name, d.qualification as doctor_qualification, d.code as doctor_code,
           t.token_code, t.bp, t.temp, t.pulse, t.weight, t.spo2
    FROM prescriptions pr
    JOIN patients p ON pr.patient_id = p.id
    JOIN doctors d ON pr.doctor_id = d.id
    LEFT JOIN tokens t ON pr.token_id = t.id
    WHERE pr.id = ?
  `).get(info.lastInsertRowid);

  res.status(201).json(created);
});

module.exports = router;
