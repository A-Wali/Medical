const express = require('express');
const db = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, (req, res) => {
  const { start_date, end_date, category } = req.query;
  let sql = 'SELECT * FROM clinic_expenses WHERE 1=1';
  const params = [];
  if (start_date) { sql += ' AND expense_date >= ?'; params.push(start_date); }
  if (end_date) { sql += ' AND expense_date <= ?'; params.push(end_date); }
  if (category) { sql += ' AND category = ?'; params.push(category); }
  sql += ' ORDER BY expense_date DESC, id DESC';
  res.json(db.prepare(sql).all(...params));
});

router.get('/summary', authMiddleware, (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const start = req.query.start_date || today;
  const end = req.query.end_date || today;

  const income = db.prepare(`
    SELECT COALESCE(SUM(fee_amount), 0) as total
    FROM tokens WHERE token_date >= ? AND token_date <= ? AND payment_status = 'Paid' AND status != 'Cancelled'
  `).get(start, end).total;

  const payouts = db.prepare(`
    SELECT COALESCE(SUM(total_payout), 0) as total
    FROM doctor_payouts WHERE date(paid_at) >= ? AND date(paid_at) <= ?
  `).get(start, end).total;

  const expenses = db.prepare(`
    SELECT COALESCE(SUM(amount), 0) as total
    FROM clinic_expenses WHERE expense_date >= ? AND expense_date <= ?
  `).get(start, end).total;

  res.json({
    start_date: start,
    end_date: end,
    token_income: income,
    doctor_payouts: payouts,
    clinic_expenses: expenses,
    net_profit: income - payouts - expenses
  });
});

router.post('/', authMiddleware, (req, res) => {
  const { expense_date, category, title, amount, payment_method, notes } = req.body;
  if (!title || !amount) return res.status(400).json({ error: 'Title and amount are required' });
  const date = expense_date || new Date().toISOString().slice(0, 10);
  const info = db.prepare(`
    INSERT INTO clinic_expenses (expense_date, category, title, amount, payment_method, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(date, category || 'Supplies', title, Number(amount), payment_method || 'Cash', notes || '', req.user.id);
  res.status(201).json(db.prepare('SELECT * FROM clinic_expenses WHERE id = ?').get(info.lastInsertRowid));
});

router.delete('/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM clinic_expenses WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
