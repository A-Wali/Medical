import React, { useEffect, useState } from 'react';
import { Search, UserPlus, AlertTriangle, FileText } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Patients() {
  const { apiFetch } = useApp();
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState({
    name: '', age: '', gender: 'Male', phone: '', cnic: '', address: '', blood_group: '', allergies: '', bp: '', temp: '', pulse: '', weight: '', spo2: ''
  });

  const loadPatients = async (q = '') => {
    const rows = await apiFetch(`/api/patients${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    setPatients(rows);
  };

  useEffect(() => { loadPatients(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadPatients(query);
  };

  const viewHistory = async (id) => {
    const data = await apiFetch(`/api/patients/${id}`);
    setSelected(data);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (photoFile) fd.append('photo', photoFile);
    await apiFetch('/api/patients', { method: 'POST', body: fd });
    setShowForm(false);
    setPhotoFile(null);
    setForm({ name: '', age: '', gender: 'Male', phone: '', cnic: '', address: '', blood_group: '', allergies: '', bp: '', temp: '', pulse: '', weight: '', spo2: '' });
    loadPatients(query);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Patient Records & Case History"
        subtitle="MR# registry, vitals, drug allergy alerts & visit history"
        actions={
          <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold">
            <UserPlus className="w-4 h-4" />
            Register Patient
          </button>
        }
      />

      <main className="p-6 space-y-6">
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">New Patient Registration</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input required placeholder="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input type="number" placeholder="Age" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
              <input placeholder="Phone (0300-...)" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="CNIC" value={form.cnic} onChange={e => setForm(f => ({ ...f, cnic: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Blood Group (e.g. B+)" value={form.blood_group} onChange={e => setForm(f => ({ ...f, blood_group: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Drug Allergies (e.g. Penicillin)" value={form.allergies} onChange={e => setForm(f => ({ ...f, allergies: e.target.value }))} className="border border-red-200 bg-red-50/40 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Address" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <div className="md:col-span-2 flex items-center gap-2 text-xs text-slate-600">
                <span className="font-semibold">Photo (Optional):</span>
                <input type="file" accept="image/*" onChange={e => setPhotoFile(e.target.files[0] || null)} className="text-xs" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
              <button type="submit" className="px-4 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">Save Patient</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <form onSubmit={handleSearch} className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by MR#, Name, Phone or CNIC..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <button type="submit" className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold">Search</button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                    <th className="pb-2.5">MR#</th>
                    <th className="pb-2.5">Patient</th>
                    <th className="pb-2.5">Phone</th>
                    <th className="pb-2.5">Allergies</th>
                    <th className="pb-2.5 text-right">History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patients.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 font-mono text-xs font-bold text-emerald-700">{p.mr_no}</td>
                      <td className="py-3">
                        <div className="font-semibold text-slate-800">{p.name}</div>
                        <div className="text-xs text-slate-500">{p.age}y • {p.gender} {p.blood_group ? `• ${p.blood_group}` : ''}</div>
                      </td>
                      <td className="py-3 text-xs text-slate-600">{p.phone}</td>
                      <td className="py-3">
                        {p.allergies ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertTriangle className="w-3 h-3" /> {p.allergies}
                          </span>
                        ) : <span className="text-xs text-slate-400">None</span>}
                      </td>
                      <td className="py-3 text-right">
                        <button onClick={() => viewHistory(p.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
                          <FileText className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Case History Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            {!selected ? (
              <div className="text-center text-slate-400 text-sm py-12">Select a patient to view case history & vitals</div>
            ) : (
              <div className="space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <div className="font-mono text-xs font-bold text-emerald-700">{selected.patient.mr_no}</div>
                  <h3 className="text-lg font-bold text-slate-900">{selected.patient.name}</h3>
                  <p className="text-xs text-slate-500">{selected.patient.age}y / {selected.patient.gender} • {selected.patient.phone}</p>
                </div>

                {selected.patient.allergies && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>Allergy Alert: {selected.patient.allergies}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                  <div><span className="text-slate-400">BP:</span> <strong>{selected.patient.bp || '-'}</strong></div>
                  <div><span className="text-slate-400">Temp:</span> <strong>{selected.patient.temp || '-'}</strong></div>
                  <div><span className="text-slate-400">Pulse:</span> <strong>{selected.patient.pulse || '-'}</strong></div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase mb-2">Prescriptions ({selected.prescriptions.length})</h4>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {selected.prescriptions.map(rx => (
                      <div key={rx.id} className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 text-xs">
                        <div className="font-semibold text-slate-800">{rx.diagnosis || 'Consultation'}</div>
                        <div className="text-slate-500">{rx.doctor_name} • {new Date(rx.created_at).toLocaleDateString()}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
