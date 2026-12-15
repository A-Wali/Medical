import React, { useEffect, useState } from 'react';
import { Save, DatabaseBackup, Download, ShieldCheck } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Settings() {
  const { apiFetch, settings, fetchSettings } = useApp();
  const [form, setForm] = useState(settings);
  const [backups, setBackups] = useState([]);
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Receptionist' });
  const [msg, setMsg] = useState('');

  const load = async () => {
    const [bks, usrs] = await Promise.all([apiFetch('/api/backups'), apiFetch('/api/settings/users')]);
    setBackups(bks);
    setUsers(usrs);
  };

  useEffect(() => {
    setForm(settings);
    load();
  }, [settings]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await apiFetch('/api/settings', { method: 'PUT', body: JSON.stringify(form) });
    await fetchSettings();
    setMsg('Clinic settings saved!');
    setTimeout(() => setMsg(''), 3000);
  };

  const handleCreateBackup = async () => {
    await apiFetch('/api/backups/create', { method: 'POST' });
    load();
    setMsg('Local backup created!');
    setTimeout(() => setMsg(''), 3000);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    await apiFetch('/api/settings/users', { method: 'POST', body: JSON.stringify(newUser) });
    setNewUser({ name: '', email: '', password: '', role: 'Receptionist' });
    load();
    setMsg('New user created!');
    setTimeout(() => setMsg(''), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title="Clinic Settings, Backups & RBAC" subtitle="Configure clinic branding, 80mm slip notes, local backups & user permissions" />

      <main className="p-6 space-y-6">
        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">{msg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Clinic Settings */}
          <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Clinic Branding & Slip Settings</h2>
            <input placeholder="Clinic Name" value={form.clinic_name || ''} onChange={e => setForm(f => ({ ...f, clinic_name: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Tagline" value={form.tagline || ''} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="Address" value={form.address || ''} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Phone" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
              <input placeholder="Currency (Rs.)" value={form.currency || ''} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            </div>
            <input placeholder="80mm Slip Header Note" value={form.slip_header_note || ''} onChange={e => setForm(f => ({ ...f, slip_header_note: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="80mm Slip Footer Note" value={form.slip_footer_note || ''} onChange={e => setForm(f => ({ ...f, slip_footer_note: e.target.value }))} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <button type="submit" className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold">
              <Save className="w-4 h-4" /> Save Settings
            </button>
          </form>

          {/* Backups */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <DatabaseBackup className="w-4 h-4 text-emerald-600" />
                Offline Database Backups
              </h2>
              <button onClick={handleCreateBackup} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold">
                Create Backup Now
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {backups.length === 0 ? (
                <p className="text-xs text-slate-400">No backups created yet.</p>
              ) : backups.map(b => (
                <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <div className="font-semibold text-slate-800">{b.file_name}</div>
                    <div className="text-slate-500">{(b.size_bytes / 1024).toFixed(1)} KB • {b.backup_type} • {b.gdrive_status}</div>
                  </div>
                  <a href={`/api/backups/download/${b.id}`} className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg" title="Download">
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Users & RBAC */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Users & Role-Based Access
          </h2>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl">
            <input required placeholder="Full Name" value={newUser.name} onChange={e => setNewUser(u => ({ ...u, name: e.target.value }))} className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white" />
            <input required type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser(u => ({ ...u, email: e.target.value }))} className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white" />
            <input required type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))} className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white" />
            <select value={newUser.role} onChange={e => setNewUser(u => ({ ...u, role: e.target.value }))} className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs bg-white">
              <option value="Receptionist">Receptionist</option>
              <option value="Doctor">Doctor</option>
              <option value="Nurse">Nurse</option>
              <option value="Accountant">Accountant</option>
              <option value="Dispenser">Dispenser / Pharmacy</option>
              <option value="Lab Tech">Lab Technician</option>
              <option value="Manager">Clinic Manager</option>
              <option value="Super Admin">Super Admin</option>
            </select>
            <button type="submit" className="bg-emerald-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold">Create User</button>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                  <th className="pb-2.5">Name</th>
                  <th className="pb-2.5">Email</th>
                  <th className="pb-2.5">Role</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-semibold">{u.name}</td>
                    <td className="py-2.5 text-xs text-slate-600">{u.email}</td>
                    <td className="py-2.5"><span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">{u.role}</span></td>
                    <td className="py-2.5 text-xs">{u.is_active ? 'Active' : 'Inactive'}</td>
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
