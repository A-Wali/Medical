import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Staff() {
  const { apiFetch, settings } = useApp();
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', role: 'Nurse', phone: '', cnic: '', shift: 'Morning (08:00 AM - 04:00 PM)', salary: 30000 });

  const load = async () => setStaff(await apiFetch('/api/staff'));
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiFetch('/api/staff', { method: 'POST', body: JSON.stringify(form) });
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this staff member?')) return;
    await apiFetch(`/api/staff/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Clinic Staff Management"
        subtitle="Nurses, Receptionists, Dispensers, Lab Techs & Support Staff"
        actions={
          <button onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-1.5 bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-semibold">
            <Plus className="w-4 h-4" /> Add Staff
          </button>
        }
      />

      <main className="p-6 space-y-6">
        {showForm && (
          <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 grid grid-cols-1 md:grid-cols-3 gap-3">
            <input required placeholder="Full Name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <option>Nurse</option><option>Receptionist</option><option>Dispenser</option><option>Lab Tech</option><option>Ward Boy</option><option>Accountant</option>
            </select>
            <input placeholder="Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="CNIC" value={form.cnic} onChange={e => setForm(f => ({ ...f, cnic: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Shift" value={form.shift} onChange={e => setForm(f => ({ ...f, shift: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <div className="flex gap-2">
              <input type="number" placeholder="Salary" value={form.salary} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm flex-1" />
              <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold">Save</button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search staff by name, role, phone or shift..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-sm"
            />
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Name</th>
                <th className="pb-2.5">Role</th>
                <th className="pb-2.5">Phone</th>
                <th className="pb-2.5">Shift</th>
                <th className="pb-2.5">Salary</th>
                <th className="pb-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.filter(s => !search.trim() || `${s.name} ${s.role} ${s.phone} ${s.shift}`.toLowerCase().includes(search.toLowerCase())).map(s => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 font-semibold text-slate-800">{s.name}</td>
                  <td className="py-3"><span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{s.role}</span></td>
                  <td className="py-3 text-xs text-slate-600">{s.phone}</td>
                  <td className="py-3 text-xs text-slate-600">{s.shift}</td>
                  <td className="py-3 font-semibold">{settings.currency} {Number(s.salary).toLocaleString()}</td>
                  <td className="py-3 text-right">
                    <button onClick={() => handleDelete(s.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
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
