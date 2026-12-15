const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Auto-seed common medicines if empty
const count = db.prepare('SELECT COUNT(*) as c FROM medicines').get().c;
if (count === 0) {
  const defaults = [
    ['Tab. Panadol 500mg', 'Paracetamol', '1 tab', 'TDS (3x Daily)', '3 days'],
    ['Tab. Augmentin 625mg', 'Amoxicillin + Clavulanate', '1 tab', 'BD (Twice Daily)', '5 days'],
    ['Cap. Omeprazole 20mg', 'Omeprazole', '1 cap', 'OD (Before Breakfast)', '14 days'],
    ['Tab. Amlodipine 5mg', 'Amlodipine', '1 tab', 'OD (Once Daily)', '30 days'],
    ['Tab. Brufen 400mg', 'Ibuprofen', '1 tab', 'BD (After Meal)', '5 days'],
    ['Tab. Rigix 10mg', 'Cetirizine', '1 tab', 'HS (At Night)', '5 days'],
    ['Syp. Calpol 120mg/5ml', 'Paracetamol', '5 ml', 'TDS', '3 days'],
    ['Tab. Glucophage 500mg', 'Metformin', '1 tab', 'BD (With Meal)', '30 days'],
    ['Tab. Azomax 500mg', 'Azithromycin', '1 tab', 'OD', '3 days'],
    ['Tab. Flagyl 400mg', 'Metronidazole', '1 tab', 'TDS', '5 days'],
    ['Cap. Risek 40mg', 'Omeprazole', '1 cap', 'OD (Before Breakfast)', '14 days'],
    ['Tab. Losartan 50mg', 'Losartan', '1 tab', 'OD', '30 days']
  ];
  const ins = db.prepare('INSERT INTO medicines (name, generic_name, default_dosage, default_frequency, default_duration) VALUES (?, ?, ?, ?, ?)');
  defaults.forEach(m => ins.run(...m));
}

router.get('/', authMiddleware, (req, res) => {
  res.json(db.prepare('SELECT * FROM medicines ORDER BY name ASC').all());
});

router.post('/', authMiddleware, (req, res) => {
  const { name, generic_name, default_dosage, default_frequency, default_duration } = req.body;
  if (!name) return res.status(400).json({ error: 'Medicine name is required' });
  try {
    const info = db.prepare('INSERT INTO medicines (name, generic_name, default_dosage, default_frequency, default_duration) VALUES (?, ?, ?, ?, ?)').run(
      name, generic_name || '', default_dosage || '1 tab', default_frequency || 'BD', default_duration || '5 days'
    );
    res.status(201).json(db.prepare('SELECT * FROM medicines WHERE id = ?').get(info.lastInsertRowid));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
