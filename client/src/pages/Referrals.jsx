import React, { useEffect, useState } from 'react';
import { Printer, Plus, CheckCircle, Search } from 'lucide-react';
import Header from '../components/Header';
import ThermalSlip80mm from '../components/slips/ThermalSlip80mm';
import { useApp } from '../context/AppContext';

export default function Referrals() {
  const { apiFetch } = useApp();
  const [referrals, setReferrals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slipData, setSlipData] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ patient_id: '', doctor_id: '', referral_type: 'Lab', referred_to: '', reason: '', urgency: 'Routine' });

  const load = async () => {
    const [refs, pats, docs] = await Promise.all([apiFetch('/api/referrals'), apiFetch('/api/patients'), apiFetch('/api/doctors')]);
    setReferrals(refs);
    setPatients(pats);
    setDoctors(docs);
    if (!form.doctor_id && docs.length > 0) setForm(f => ({ ...f, doctor_id: docs[0].id }));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const created = await apiFetch('/api/referrals', { method: 'POST', body: JSON.stringify(form) });
    setShowForm(false);
    setSlipData(created);
    load();
    setTimeout(() => window.print(), 200);
  };

  const markCompleted = async (id) => {
    await apiFetch(`/api/referrals/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status: 'Completed' }) });
    load();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Referrals Tracking"
        subtitle="Track Lab, Imaging, Specialist & Hospital referrals"
        actions={
          <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold">
            <Plus className="w-4 h-4" /> New Referral
          </button>
        }
      />

      <main className="p-6 space-y-6 print:hidden">
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            <select required value={form.patient_id} onChange={e => setForm(f => ({ ...f, patient_id: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <option value="">-- Select Patient --</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.mr_no} - {p.name}</option>)}
            </select>
            <select required value={form.doctor_id} onChange={e => setForm(f => ({ ...f, doctor_id: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
              {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={form.referral_type} onChange={e => setForm(f => ({ ...f, referral_type: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <option>Lab</option><option>Imaging</option><option>Specialist</option><option>Hospital</option>
            </select>
            <input required placeholder="Referred To (Lab / Specialist)" value={form.referred_to} onChange={e => setForm(f => ({ ...f, referred_to: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Reason / Clinical Note" value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <select value={form.urgency} onChange={e => setForm(f => ({ ...f, urgency: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm flex-1">
                <option>Routine</option><option>Urgent</option>
              </select>
              <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold">Save & Print</button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search referrals by patient, doctor, or target..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Patient</th>
                <th className="pb-2.5">Referred By</th>
                <th className="pb-2.5">Type & Target</th>
                <th className="pb-2.5">Urgency</th>
                <th className="pb-2.5">Status</th>
                <th className="pb-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {referrals.filter(r => !search.trim() || `${r.patient_name} ${r.from_doctor_name} ${r.referred_to} ${r.referral_type} ${r.status}`.toLowerCase().includes(search.toLowerCase())).map(r => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3">
                    <div className="font-semibold text-slate-800">{r.patient_name}</div>
                    <div className="text-xs text-slate-500">{r.mr_no}</div>
                  </td>
                  <td className="py-3 text-xs text-slate-600">{r.doctor_name}</td>
                  <td className="py-3">
                    <div className="font-semibold text-slate-800">{r.referred_to}</div>
                    <div className="text-xs text-slate-500">{r.referral_type} • {r.reason}</div>
                  </td>
                  <td className="py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.urgency === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{r.urgency}</span>
                  </td>
                  <td className="py-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{r.status}</span>
                  </td>
                  <td className="py-3 text-right space-x-1">
                    {r.status !== 'Completed' && (
                      <button onClick={() => markCompleted(r.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Mark Completed">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => { setSlipData(r); setTimeout(() => window.print(), 200); }} className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg" title="Print 80mm Slip">
                      <Printer className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      <ThermalSlip80mm type="referral" data={slipData} />
    </div>
  );
}
