const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads', 'patients');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `patient-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

function generateMrNo() {
  const year = new Date().getFullYear();
  const last = db.prepare('SELECT mr_no FROM patients WHERE mr_no LIKE ? ORDER BY id DESC LIMIT 1').get(`MR-${year}-%`);
  let seq = 1;
  if (last && last.mr_no) {
    const parts = last.mr_no.split('-');
    seq = (parseInt(parts[2], 10) || 0) + 1;
  }
  return `MR-${year}-${String(seq).padStart(4, '0')}`;
}

router.get('/', authMiddleware, (req, res) => {
  const q = (req.query.q || '').trim();
  if (q) {
    const like = `%${q}%`;
    const rows = db.prepare(`
      SELECT * FROM patients
      WHERE mr_no LIKE ? OR name LIKE ? OR phone LIKE ? OR cnic LIKE ?
      ORDER BY id DESC
    `).all(like, like, like, like);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM patients ORDER BY id DESC').all();
  res.json(rows);
});

router.get('/:id', authMiddleware, (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!patient) return res.status(404).json({ error: 'Patient not found' });

  const visits = db.prepare(`
    SELECT t.*, d.name as doctor_name, d.code as doctor_code
    FROM tokens t
    JOIN doctors d ON t.doctor_id = d.id
    WHERE t.patient_id = ?
    ORDER BY t.created_at DESC
  `).all(req.params.id);

  const prescriptions = db.prepare(`
    SELECT p.*, d.name as doctor_name, d.qualification as doctor_qualification
    FROM prescriptions p
    JOIN doctors d ON p.doctor_id = d.id
    WHERE p.patient_id = ?
    ORDER BY p.created_at DESC
  `).all(req.params.id);

  const referrals = db.prepare(`
    SELECT r.*, d.name as doctor_name
    FROM referrals r
    JOIN doctors d ON r.doctor_id = d.id
    WHERE r.patient_id = ?
    ORDER BY r.created_at DESC
  `).all(req.params.id);

  res.json({ patient, visits, prescriptions, referrals });
});

router.post('/', authMiddleware, upload.single('photo'), (req, res) => {
  const { name, age, gender, phone, cnic, address, blood_group, allergies, bp, temp, pulse, weight, spo2 } = req.body;
  if (!name) return res.status(400).json({ error: 'Patient name is required' });
  const mr_no = generateMrNo();
  const photo_url = req.file ? `/uploads/patients/${req.file.filename}` : '';
  const info = db.prepare(`
    INSERT INTO patients (mr_no, name, age, gender, phone, cnic, address, blood_group, allergies, photo_url, bp, temp, pulse, weight, spo2)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    mr_no, name, Number(age || 0), gender || 'Male', phone || '', cnic || '', address || '',
    blood_group || '', allergies || '', photo_url, bp || '', temp || '', pulse || '', weight || '', spo2 || ''
  );
  res.status(201).json(db.prepare('SELECT * FROM patients WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id', authMiddleware, upload.single('photo'), (req, res) => {
  const existing = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Patient not found' });
  const { name, age, gender, phone, cnic, address, blood_group, allergies, bp, temp, pulse, weight, spo2 } = req.body;
  const photo_url = req.file ? `/uploads/patients/${req.file.filename}` : existing.photo_url;
  db.prepare(`
    UPDATE patients SET
      name = ?, age = ?, gender = ?, phone = ?, cnic = ?, address = ?,
      blood_group = ?, allergies = ?, photo_url = ?, bp = ?, temp = ?, pulse = ?, weight = ?, spo2 = ?
    WHERE id = ?
  `).run(
    name || existing.name, Number(age ?? existing.age), gender || existing.gender,
    phone ?? existing.phone, cnic ?? existing.cnic, address ?? existing.address,
    blood_group ?? existing.blood_group, allergies ?? existing.allergies, photo_url,
    bp ?? existing.bp, temp ?? existing.temp, pulse ?? existing.pulse, weight ?? existing.weight, spo2 ?? existing.spo2,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id));
});

module.exports = router;
