import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Expenses() {
  const { apiFetch, settings } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ token_income: 0, doctor_payouts: 0, clinic_expenses: 0, net_profit: 0 });
  const [form, setForm] = useState({ expense_date: today, category: 'Supplies', title: '', amount: '', payment_method: 'Cash', notes: '' });

  const load = async (s = start, e = end) => {
    const [list, sum] = await Promise.all([
      apiFetch(`/api/expenses?start_date=${s}&end_date=${e}`),
      apiFetch(`/api/expenses/summary?start_date=${s}&end_date=${e}`)
    ]);
    setExpenses(list);
    setSummary(sum);
  };

  useEffect(() => { load(); }, []);

  const setPreset = (days) => {
    const endD = new Date();
    const startD = new Date();
    startD.setDate(endD.getDate() - days);
    const s = startD.toISOString().slice(0, 10);
    const e = endD.toISOString().slice(0, 10);
    setStart(s); setEnd(e);
    load(s, e);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await apiFetch('/api/expenses', { method: 'POST', body: JSON.stringify(form) });
    setForm(f => ({ ...f, title: '', amount: '', notes: '' }));
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' });
    load();
  };

  const cur = settings?.currency || 'Rs.';

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title="Finance & Clinic Expenses" subtitle="Track daily/weekly/monthly clinic expenses, staff salaries & net profit" />

      <main className="p-6 space-y-6">
        {/* Period Filter */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setPreset(0)} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100">Today</button>
            <button onClick={() => setPreset(7)} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100">Last 7 Days</button>
            <button onClick={() => setPreset(30)} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100">Last 30 Days</button>
          </div>
          <div className="flex items-center gap-2">
            <input type="date" value={start} onChange={e => setStart(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs" />
            <input type="date" value={end} onChange={e => setEnd(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs" />
            <button onClick={() => load()} className="bg-emerald-600 text-white px-4 py-1.5 rounded-xl text-xs font-semibold">Apply</button>
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Token Fee Income</p>
            <p className="text-xl font-bold text-emerald-700 mt-1 flex items-center gap-1"><TrendingUp className="w-4 h-4" /> {cur} {Number(summary.token_income).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Doctor Payouts</p>
            <p className="text-xl font-bold text-amber-600 mt-1">{cur} {Number(summary.doctor_payouts).toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">Clinic Expenses</p>
            <p className="text-xl font-bold text-red-600 mt-1 flex items-center gap-1"><TrendingDown className="w-4 h-4" /> {cur} {Number(summary.clinic_expenses).toLocaleString()}</p>
          </div>
          <div className="bg-emerald-600 text-white rounded-2xl p-4">
            <p className="text-xs text-emerald-100">Net Clinic Profit</p>
            <p className="text-xl font-bold mt-1 flex items-center gap-1"><Wallet className="w-4 h-4" /> {cur} {Number(summary.net_profit).toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2"><Plus className="w-4 h-4 text-emerald-600" /> Add Expense</h2>
            <input type="date" value={form.expense_date} onChange={e => setForm(f => ({ ...f, expense_date: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <option>Supplies</option><option>Staff Salary</option><option>Electricity</option><option>Rent</option><option>Maintenance</option><option>Equipment</option><option>Other</option>
            </select>
            <input required placeholder="Expense Title (e.g. Thermal Rolls)" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Amount" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <select value={form.payment_method} onChange={e => setForm(f => ({ ...f, payment_method: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
                <option>Cash</option><option>Bank Transfer</option>
              </select>
            </div>
            <input placeholder="Notes (Optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm">Save Expense</button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 overflow-x-auto">
            <h2 className="text-base font-bold text-slate-900 mb-4">Expense Ledger ({expenses.length})</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                  <th className="pb-2.5">Date</th>
                  <th className="pb-2.5">Category</th>
                  <th className="pb-2.5">Title</th>
                  <th className="pb-2.5">Amount</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map(ex => (
                  <tr key={ex.id}>
                    <td className="py-3 text-xs text-slate-600">{ex.expense_date}</td>
                    <td className="py-3"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full text-xs font-semibold">{ex.category}</span></td>
                    <td className="py-3 font-semibold text-slate-800">{ex.title}</td>
                    <td className="py-3 font-bold text-red-600">{cur} {Number(ex.amount).toLocaleString()}</td>
                    <td className="py-3 text-right">
                      <button onClick={() => handleDelete(ex.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
