import React, { useEffect, useState } from 'react';
import { Printer, Plus, Search, CheckCircle, PlayCircle, XCircle } from 'lucide-react';
import Header from '../components/Header';
import ThermalSlip80mm from '../components/slips/ThermalSlip80mm';
import WhatsAppShareBtn from '../components/slips/WhatsAppShareBtn';
import { useApp } from '../context/AppContext';

export default function TokenDesk() {
  const { apiFetch, settings } = useApp();
  const [tokens, setTokens] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [patientSearch, setPatientSearch] = useState('');
  const [slipData, setSlipData] = useState(null);

  const [form, setForm] = useState({
    doctor_id: '',
    patient_id: '',
    fee_amount: '',
    payment_status: 'Paid',
    bp: '', temp: '', pulse: '', weight: '', spo2: '', notes: ''
  });

  const loadData = async () => {
    const [toks, docs, pats] = await Promise.all([
      apiFetch(`/api/tokens${selectedDoctor ? `?doctor_id=${selectedDoctor}` : ''}`),
      apiFetch('/api/doctors'),
      apiFetch('/api/patients')
    ]);
    setTokens(toks);
    setDoctors(docs);
    setPatients(pats);
    if (!form.doctor_id && docs.length > 0) {
      setForm(f => ({ ...f, doctor_id: docs[0].id, fee_amount: docs[0].consultation_fee }));
    }
  };

  useEffect(() => { loadData(); }, [selectedDoctor]);

  const handleDoctorChange = (docId) => {
    const doc = doctors.find(d => String(d.id) === String(docId));
    setForm(f => ({ ...f, doctor_id: docId, fee_amount: doc ? doc.consultation_fee : '' }));
  };

  const handleIssueToken = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id) return alert('Select both Doctor and Patient');
    const created = await apiFetch('/api/tokens', {
      method: 'POST',
      body: JSON.stringify(form)
    });
    setTokens(prev => [created, ...prev]);
    setSlipData(created);
    setForm(f => ({ ...f, patient_id: '', bp: '', temp: '', pulse: '', weight: '', spo2: '', notes: '' }));
    setTimeout(() => window.print(), 250);
  };

  const updateStatus = async (id, status) => {
    await apiFetch(`/api/tokens/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    loadData();
  };

  const handlePrint = (tok) => {
    setSlipData(tok);
    setTimeout(() => window.print(), 200);
  };

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    p.mr_no.toLowerCase().includes(patientSearch.toLowerCase()) ||
    (p.phone || '').includes(patientSearch)
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title="OPD Token Desk" subtitle="Issue doctor-wise tokens, record vitals & print 80mm thermal slips" />

      <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
        {/* Issue Token Form */}
        <form onSubmit={handleIssueToken} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4 h-fit">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-600" />
            Issue New Token
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Select Doctor</label>
            <select
              value={form.doctor_id}
              onChange={(e) => handleDoctorChange(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {doctors.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.code}) - {settings.currency} {d.consultation_fee}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Search & Select Patient</label>
            <div className="relative mb-2">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search MR#, name or phone..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <select
              required
              value={form.patient_id}
              onChange={(e) => setForm(f => ({ ...f, patient_id: e.target.value }))}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="">-- Choose Patient --</option>
              {filteredPatients.map(p => (
                <option key={p.id} value={p.id}>{p.mr_no} - {p.name} ({p.phone})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Fee ({settings.currency})</label>
              <input
                type="number"
                value={form.fee_amount}
                onChange={(e) => setForm(f => ({ ...f, fee_amount: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment</label>
              <select
                value={form.payment_status}
                onChange={(e) => setForm(f => ({ ...f, payment_status: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm"
              >
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Waived">Waived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Vitals (Optional)</label>
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="BP (120/80)" value={form.bp} onChange={e => setForm(f => ({ ...f, bp: e.target.value }))} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" />
              <input placeholder="Temp (98.6)" value={form.temp} onChange={e => setForm(f => ({ ...f, temp: e.target.value }))} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" />
              <input placeholder="Pulse (76)" value={form.pulse} onChange={e => setForm(f => ({ ...f, pulse: e.target.value }))} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" />
              <input placeholder="Weight (kg)" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" />
              <input placeholder="SpO2 (%)" value={form.spo2} onChange={e => setForm(f => ({ ...f, spo2: e.target.value }))} className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" />
            </div>
          </div>

          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 transition">
            <Printer className="w-4 h-4" />
            Issue & Print 80mm Token
          </button>
        </form>

        {/* Today's Queue Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900">Today's Token Queue ({tokens.length})</h2>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search token, patient, MR#..."
                  value={form._queueSearch || ''}
                  onChange={(e) => setForm(f => ({ ...f, _queueSearch: e.target.value }))}
                  className="pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs w-48"
                />
              </div>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium"
              >
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                  <th className="pb-2.5">Token</th>
                  <th className="pb-2.5">Patient</th>
                  <th className="pb-2.5">Doctor</th>
                  <th className="pb-2.5">Status</th>
                  <th className="pb-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tokens.filter(tok => !form._queueSearch?.trim() || `${tok.token_code} ${tok.patient_name} ${tok.mr_no} ${tok.doctor_name} ${tok.status}`.toLowerCase().includes(form._queueSearch.toLowerCase())).map(tok => (
                  <tr key={tok.id} className="hover:bg-slate-50/70">
                    <td className="py-3 font-mono font-bold text-emerald-700">{tok.token_code}</td>
                    <td className="py-3">
                      <div className="font-semibold text-slate-800">{tok.patient_name}</div>
                      <div className="text-xs text-slate-500">{tok.mr_no}</div>
                    </td>
                    <td className="py-3 text-xs text-slate-600">{tok.doctor_name}</td>
                    <td className="py-3">
                      <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        tok.status === 'Checked' ? 'bg-emerald-100 text-emerald-700' :
                        tok.status === 'In Consultation' ? 'bg-blue-100 text-blue-700' :
                        tok.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>{tok.status}</span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {tok.status === 'Waiting' && (
                          <button onClick={() => updateStatus(tok.id, 'In Consultation')} title="Call In" className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg">
                            <PlayCircle className="w-4 h-4" />
                          </button>
                        )}
                        {tok.status !== 'Checked' && tok.status !== 'Cancelled' && (
                          <button onClick={() => updateStatus(tok.id, 'Checked')} title="Mark Checked" className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        {tok.status === 'Waiting' && (
                          <button onClick={() => updateStatus(tok.id, 'Cancelled')} title="Cancel" className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button onClick={() => handlePrint(tok)} title="Print 80mm Slip" className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg">
                          <Printer className="w-4 h-4" />
                        </button>
                        <WhatsAppShareBtn
                          phone={tok.patient_phone}
                          label="WA"
                          message={`*${settings.clinic_name}*\nToken: *${tok.token_code}*\nDoctor: ${tok.doctor_name}\nPatient: ${tok.patient_name} (${tok.mr_no})\nDate: ${tok.token_date}`}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <ThermalSlip80mm type="token" data={slipData} />
    </div>
  );
}
