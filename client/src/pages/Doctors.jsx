import React, { useEffect, useState } from 'react';
import { Plus, Power, Search } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Doctors() {
  const { apiFetch, settings } = useApp();
  const [doctors, setDoctors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showCatForm, setShowCatForm] = useState(false);
  const [search, setSearch] = useState('');
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [form, setForm] = useState({
    name: '', code: '', category_id: '', qualification: '', phone: '', room_no: '',
    consultation_fee: 1500, per_patient_payout: 1000, working_days: 'Mon,Tue,Wed,Thu,Fri,Sat', timing_slot: '09:00 AM - 02:00 PM'
  });

  const load = async () => {
    const [docs, cats] = await Promise.all([apiFetch('/api/doctors'), apiFetch('/api/doctors/categories')]);
    setDoctors(docs);
    setCategories(cats);
    if (!form.category_id && cats.length > 0) setForm(f => ({ ...f, category_id: cats[0].id }));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiFetch('/api/doctors', { method: 'POST', body: JSON.stringify(form) });
    setShowForm(false);
    load();
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    await apiFetch('/api/doctors/categories', { method: 'POST', body: JSON.stringify(catForm) });
    setCatForm({ name: '', description: '' });
    setShowCatForm(false);
    load();
  };

  const toggleAvailability = async (doc) => {
    await apiFetch(`/api/doctors/${doc.id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ is_available: !doc.is_available })
    });
    load();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Doctors, Categories & Timings"
        subtitle="Manage OPD doctors, token codes, fees, per-patient payout rates & availability"
        actions={
          <div className="flex items-center gap-2">
            <button onClick={() => setShowCatForm(!showCatForm)} className="inline-flex items-center gap-1.5 bg-white border border-emerald-600 text-emerald-700 px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-emerald-50">
              <Plus className="w-4 h-4" /> Add Department
            </button>
            <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold">
              <Plus className="w-4 h-4" /> Add Doctor
            </button>
          </div>
        }
      />

      <main className="p-6 space-y-6">
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Departments:</span>
            {categories.map(c => (
              <span key={c.id} className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-medium">
                {c.name}
              </span>
            ))}
          </div>
        )}

        {showCatForm && (
          <form onSubmit={handleCreateCategory} className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-800">Add New Department / Specialty</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input required placeholder="Department Name (e.g. Cardiology, Dental) *" value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Description (optional)" value={catForm.description} onChange={e => setCatForm(f => ({ ...f, description: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCatForm(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl">Save Department</button>
            </div>
          </form>
        )}
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input required placeholder="Doctor Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input required placeholder="Code (e.g. SLM) *" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm uppercase" />
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input placeholder="Qualification" value={form.qualification} onChange={e => setForm(f => ({ ...f, qualification: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Room No" value={form.room_no} onChange={e => setForm(f => ({ ...f, room_no: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Fee" value={form.consultation_fee} onChange={e => setForm(f => ({ ...f, consultation_fee: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Per-Patient Payout" value={form.per_patient_payout} onChange={e => setForm(f => ({ ...f, per_patient_payout: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Timing Slot" value={form.timing_slot} onChange={e => setForm(f => ({ ...f, timing_slot: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl">Save Doctor</button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search doctors by name, code, specialty or room..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Code</th>
                <th className="pb-2.5">Doctor</th>
                <th className="pb-2.5">Specialty</th>
                <th className="pb-2.5">Room & Timing</th>
                <th className="pb-2.5">OPD Fee</th>
                <th className="pb-2.5">Doctor Payout</th>
                <th className="pb-2.5 text-right">Availability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.filter(d => !search.trim() || `${d.name} ${d.code} ${d.category_name} ${d.room_no}`.toLowerCase().includes(search.toLowerCase())).map(d => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-mono font-bold text-emerald-700">{d.code}</td>
                  <td className="py-3">
                    <div className="font-semibold text-slate-800">{d.name}</div>
                    <div className="text-xs text-slate-500">{d.qualification}</div>
                  </td>
                  <td className="py-3 text-xs text-slate-600">{d.category_name}</td>
                  <td className="py-3 text-xs text-slate-600">{d.room_no} • {d.timing_slot}</td>
                  <td className="py-3 font-semibold">{settings.currency} {d.consultation_fee}</td>
                  <td className="py-3 text-emerald-700 font-semibold">{settings.currency} {d.per_patient_payout}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => toggleAvailability(d)}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold transition ${
                        d.is_available ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      {d.is_available ? 'Available' : 'Off Duty'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
