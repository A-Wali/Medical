import React, { useEffect, useState } from 'react';
import { Printer, Plus, Trash2, AlertTriangle, Save } from 'lucide-react';
import Header from '../components/Header';
import ThermalSlip80mm from '../components/slips/ThermalSlip80mm';
import { useApp } from '../context/AppContext';

export default function Consultation() {
  const { apiFetch, user } = useApp();
  const [tokens, setTokens] = useState([]);
  const [medCatalog, setMedCatalog] = useState([]);
  const [selectedToken, setSelectedToken] = useState(null);
  const [slipData, setSlipData] = useState(null);

  const [complaints, setComplaints] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [labTests, setLabTests] = useState('');
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [medicines, setMedicines] = useState([
    { name: '', dosage: '1 tab', frequency: 'BD (Twice Daily)', duration: '5 days', instructions: 'After meal' }
  ]);

  const loadQueue = async () => {
    const q = user?.doctor_id ? `?doctor_id=${user.doctor_id}` : '';
    const rows = await apiFetch(`/api/tokens${q}`);
    setTokens(rows.filter(t => t.status === 'Waiting' || t.status === 'In Consultation'));
  };

  useEffect(() => {
    loadQueue();
    apiFetch('/api/medicines').then(setMedCatalog).catch(() => {});
  }, []);

  const addMed = () => {
    setMedicines(m => [...m, { name: '', dosage: '1 tab', frequency: 'OD', duration: '5 days', instructions: '' }]);
  };

  const removeMed = (idx) => {
    setMedicines(m => m.filter((_, i) => i !== idx));
  };

  const updateMed = (idx, field, val) => {
    setMedicines(m => m.map((item, i) => i === idx ? { ...item, [field]: val } : item));
  };

  const handleSaveRx = async (e) => {
    e.preventDefault();
    if (!selectedToken) return alert('Select a patient token from the queue first');
    const created = await apiFetch('/api/consultations', {
      method: 'POST',
      body: JSON.stringify({
        token_id: selectedToken.id,
        patient_id: selectedToken.patient_id,
        doctor_id: selectedToken.doctor_id,
        complaints,
        diagnosis,
        medicines: medicines.filter(m => m.name.trim()),
        lab_tests: labTests,
        advice,
        follow_up_date: followUpDate,
        mark_checked: true
      })
    });
    setSlipData(created);
    setComplaints(''); setDiagnosis(''); setLabTests(''); setAdvice(''); setFollowUpDate('');
    setMedicines([{ name: '', dosage: '1 tab', frequency: 'BD (Twice Daily)', duration: '5 days', instructions: 'After meal' }]);
    setSelectedToken(null);
    loadQueue();
    setTimeout(() => window.print(), 250);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header title="Doctor Consultation & Rx Pad" subtitle="Write digital prescriptions, check allergies & print 80mm Rx slips" />

      <main className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
        {/* Waiting Queue */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3">Active Queue ({tokens.length})</h2>
          <div className="space-y-2">
            {tokens.length === 0 ? (
              <p className="text-xs text-slate-400">No patients waiting in queue.</p>
            ) : tokens.map(t => (
              <button
                key={t.id}
                onClick={() => setSelectedToken(t)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selectedToken?.id === t.id ? 'bg-emerald-50 border-emerald-500' : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700">{t.token_code}</span>
                  <span className="text-[11px] font-semibold text-slate-500">{t.status}</span>
                </div>
                <div className="font-semibold text-sm text-slate-800 mt-0.5">{t.patient_name}</div>
                <div className="text-xs text-slate-500">{t.doctor_name} • {t.mr_no}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Rx Pad */}
        <form onSubmit={handleSaveRx} className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
          {selectedToken ? (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-emerald-950">{selectedToken.patient_name} ({selectedToken.mr_no})</div>
                <div className="text-xs text-emerald-700">
                  Token: {selectedToken.token_code} • {selectedToken.patient_age}y / {selectedToken.patient_gender} • BP: {selectedToken.bp || '-'} | Temp: {selectedToken.temp || '-'}
                </div>
              </div>
              {selectedToken.patient_allergies && (
                <div className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 border border-red-300 px-3 py-1 rounded-lg text-xs font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  Allergy: {selectedToken.patient_allergies}
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              Select a patient from the Active Queue on the left to start consultation.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Chief Complaints</label>
              <textarea rows={2} value={complaints} onChange={e => setComplaints(e.target.value)} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm" placeholder="Fever, cough since 2 days..." />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diagnosis</label>
              <textarea rows={2} value={diagnosis} onChange={e => setDiagnosis(e.target.value)} className="w-full border border-slate-200 rounded-xl p-2.5 text-sm" placeholder="Acute Upper Respiratory Infection" />
            </div>
            <datalist id="med-catalog-list">
              {medCatalog.map(mc => <option key={mc.id} value={mc.name} />)}
            </datalist>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase">Medicines (Rx)</label>
              <button type="button" onClick={addMed} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline">
                <Plus className="w-3.5 h-3.5" /> Add Medicine
              </button>
            </div>
            <div className="space-y-2">
              {medicines.map((m, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input list="med-catalog-list" className="col-span-4 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs" placeholder="Medicine Name" value={m.name} onChange={e => updateMed(idx, 'name', e.target.value)} />
                  <input className="col-span-2 border border-slate-200 rounded-lg px-2 py-1.5 text-xs" placeholder="Dosage" value={m.dosage} onChange={e => updateMed(idx, 'dosage', e.target.value)} />
                  <input className="col-span-2 border border-slate-200 rounded-lg px-2 py-1.5 text-xs" placeholder="Freq" value={m.frequency} onChange={e => updateMed(idx, 'frequency', e.target.value)} />
                  <input className="col-span-2 border border-slate-200 rounded-lg px-2 py-1.5 text-xs" placeholder="Duration" value={m.duration} onChange={e => updateMed(idx, 'duration', e.target.value)} />
                  <input className="col-span-1 border border-slate-200 rounded-lg px-2 py-1.5 text-xs" placeholder="Note" value={m.instructions} onChange={e => updateMed(idx, 'instructions', e.target.value)} />
                  <button type="button" onClick={() => removeMed(idx)} className="col-span-1 text-red-500 hover:bg-red-50 p-1.5 rounded-lg flex justify-center">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <datalist id="med-catalog-list">
              {medCatalog.map(mc => <option key={mc.id} value={mc.name} />)}
            </datalist>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input placeholder="Lab Tests Advised" value={labTests} onChange={e => setLabTests(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input placeholder="General Advice" value={advice} onChange={e => setAdvice(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
            <input type="date" value={followUpDate} onChange={e => setFollowUpDate(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 text-sm" />
          </div>

          <button type="submit" disabled={!selectedToken} className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2">
            <Save className="w-4 h-4" />
            Save Prescription, Mark Checked & Print 80mm Rx
          </button>
        </form>
      </main>

      <ThermalSlip80mm type="prescription" data={slipData} />
    </div>
  );
}
