import React, { useEffect, useState } from 'react';
import { Calculator, Printer, CheckCircle2 } from 'lucide-react';
import Header from '../components/Header';
import ThermalSlip80mm from '../components/slips/ThermalSlip80mm';
import { useApp } from '../context/AppContext';

export default function Payouts() {
  const { apiFetch, settings } = useApp();
  const [doctors, setDoctors] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [calc, setCalc] = useState(null);
  const [slipData, setSlipData] = useState(null);

  const today = new Date().toISOString().slice(0, 10);
  const [doctorId, setDoctorId] = useState('');
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [method, setMethod] = useState('Cash');
  const [refNo, setRefNo] = useState('');

  const load = async () => {
    const [docs, pays] = await Promise.all([apiFetch('/api/doctors'), apiFetch('/api/payouts')]);
    setDoctors(docs);
    setPayouts(pays);
    if (!doctorId && docs.length > 0) setDoctorId(docs[0].id);
  };

  useEffect(() => { load(); }, []);

  const handleCalculate = async () => {
    const res = await apiFetch(`/api/payouts/calculate?doctor_id=${doctorId}&period_start=${start}&period_end=${end}`);
    setCalc(res);
  };

  const handleSettle = async () => {
    if (!calc) return;
    const created = await apiFetch('/api/payouts', {
      method: 'POST',
      body: JSON.stringify({
        ...calc,
        payment_method: method,
        reference_no: refNo
      })
    });
    setSlipData(created);
    setCalc(null);
    setRefNo('');
    load();
    setTimeout(() => window.print(), 250);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title="Doctor Weekly Payout & Settlement" subtitle="Calculate checked patients × per-patient rate & print 80mm payout receipts" />

      <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 h-fit">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600" />
            Calculate Settlement
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Doctor</label>
            <select value={doctorId} onChange={e => setDoctorId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm">
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ({settings.currency} {d.per_patient_payout}/pt)</option>)}
            </select>
          </div>

          <div className="flex gap-1.5">
            <button type="button" onClick={() => { setStart(today); setEnd(today); }} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700">Daily</button>
            <button type="button" onClick={() => { const d = new Date(); d.setDate(d.getDate() - 7); setStart(d.toISOString().slice(0, 10)); setEnd(today); }} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700">Weekly</button>
            <button type="button" onClick={() => { const d = new Date(); d.setDate(d.getDate() - 30); setStart(d.toISOString().slice(0, 10)); setEnd(today); }} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700">Monthly</button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Period Start</label>
              <input type="date" value={start} onChange={e => setStart(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Period End</label>
              <input type="date" value={end} onChange={e => setEnd(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
          </div>

          <button onClick={handleCalculate} className="w-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold py-2 rounded-xl text-sm">
            Calculate Checked Patients
          </button>

          {calc && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-sm">
              <div className="flex justify-between"><span>Checked Patients:</span><strong>{calc.checked_patients_count}</strong></div>
              <div className="flex justify-between"><span>Rate / Patient:</span><strong>{settings.currency} {calc.per_patient_rate}</strong></div>
              <div className="flex justify-between text-base font-bold text-emerald-900 border-t border-emerald-200 pt-2">
                <span>Total Payout:</span><span>{settings.currency} {calc.total_payout.toLocaleString()}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <select value={method} onChange={e => setMethod(e.target.value)} className="border border-emerald-200 rounded-lg px-2 py-1.5 text-xs bg-white">
                  <option>Cash</option><option>Bank Transfer</option>
                </select>
                <input placeholder="Ref # (Optional)" value={refNo} onChange={e => setRefNo(e.target.value)} className="border border-emerald-200 rounded-lg px-2 py-1.5 text-xs bg-white" />
              </div>

              <button onClick={handleSettle} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 mt-2">
                <CheckCircle2 className="w-4 h-4" /> Mark Paid & Print Receipt
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 mb-4">Payout History</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Doctor</th>
                <th className="pb-2.5">Period</th>
                <th className="pb-2.5">Checked</th>
                <th className="pb-2.5">Total Paid</th>
                <th className="pb-2.5">Method</th>
                <th className="pb-2.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-semibold text-slate-800">{p.doctor_name}</td>
                  <td className="py-3 text-xs text-slate-600">{p.period_start} to {p.period_end}</td>
                  <td className="py-3">{p.checked_patients_count}</td>
                  <td className="py-3 font-bold text-emerald-700">{settings.currency} {Number(p.total_payout).toLocaleString()}</td>
                  <td className="py-3 text-xs">{p.payment_method}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => { setSlipData(p); setTimeout(() => window.print(), 200); }} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg">
                      <Printer className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <ThermalSlip80mm type="payout" data={slipData} />
    </div>
  );
}
