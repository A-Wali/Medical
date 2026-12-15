import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Ticket, CheckCircle2, Banknote, Clock, Stethoscope, Tv, PlusCircle, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const { apiFetch, settings } = useApp();
  const [data, setData] = useState({ kpis: {}, doctors: [], recentTokens: [] });
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);

  const slides = [
    { title: '100% Offline-First Clinic', desc: 'Zero internet dependency — local SQLite database, bundled fonts, and instant 80mm thermal printing.', badge: 'Offline Ready' },
    { title: 'LAN Multi-System Access', desc: 'Reception, Doctors, and Waiting Area TV Screen stay synced in real time over your clinic Wi-Fi/LAN.', badge: 'Local Network' },
    { title: 'Complete Financial Control', desc: 'Track daily OPD token fees, doctor weekly/monthly payouts, staff salaries, and clinic expenses.', badge: 'Finance & Payouts' }
  ];

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    apiFetch('/api/reports/dashboard')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const { kpis, doctors, recentTokens } = data;
  const currency = settings?.currency || 'Rs.';

  const cards = [
    { label: "Today's Tokens", value: kpis.totalToday ?? 0, icon: Ticket, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { label: 'Waiting Now', value: kpis.waitingNow ?? 0, icon: Clock, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { label: 'Checked Today', value: kpis.checkedToday ?? 0, icon: CheckCircle2, color: 'bg-teal-50 text-teal-700 border-teal-200' },
    { label: "Today's Collection", value: `${currency} ${(kpis.feeToday ?? 0).toLocaleString()}`, icon: Banknote, color: 'bg-emerald-600 text-white border-emerald-700', dark: true }
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Clinic Dashboard"
        subtitle="Real-time OPD overview, doctor availability & quick actions"
        actions={
          <div className="flex items-center gap-2">
            <Link to="/tokens" className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition">
              <PlusCircle className="w-4 h-4" />
              New Token
            </Link>
            <a href="/queue-display" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition">
              <Tv className="w-4 h-4 text-emerald-600" />
              Queue Screen
            </a>
          </div>
        }
      />

      <main className="p-6 space-y-6">
        {/* Smooth Clinic Highlights Slider */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-700 text-white rounded-2xl p-5 shadow-md flex items-center justify-between gap-4">
          <div className="space-y-1 transition-all duration-500">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full text-emerald-100">
              <Sparkles className="w-3 h-3" /> {slides[slide].badge}
            </span>
            <h2 className="text-lg font-bold">{slides[slide].title}</h2>
            <p className="text-xs text-emerald-100/90 max-w-2xl">{slides[slide].desc}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={() => setSlide(s => (s - 1 + slides.length) % slides.length)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => setSlide(s => (s + 1) % slides.length)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>

        {loading ? (
          <div className="text-sm text-slate-500">Loading dashboard...</div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {cards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <div key={i} className={`rounded-2xl border p-5 shadow-sm ${c.dark ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className={`text-xs font-medium ${c.dark ? 'text-emerald-100' : 'text-slate-500'}`}>{c.label}</p>
                        <p className="text-2xl font-bold mt-1">{c.value}</p>
                      </div>
                      <div className={`p-3 rounded-xl border ${c.dark ? 'bg-emerald-500/40 border-emerald-400/40 text-white' : c.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Doctor Availability Board */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-emerald-600" />
                    Doctor Availability Board
                  </h2>
                  <Link to="/doctors" className="text-xs font-semibold text-emerald-600 hover:underline">Manage Doctors</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                        <th className="pb-2.5 font-semibold">Doctor</th>
                        <th className="pb-2.5 font-semibold">Room</th>
                        <th className="pb-2.5 font-semibold">Timing</th>
                        <th className="pb-2.5 font-semibold text-center">Waiting</th>
                        <th className="pb-2.5 font-semibold text-center">Checked</th>
                        <th className="pb-2.5 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {doctors.map(doc => (
                        <tr key={doc.id} className="hover:bg-slate-50/70">
                          <td className="py-3">
                            <div className="font-semibold text-slate-800">{doc.name}</div>
                            <div className="text-xs text-slate-500">{doc.category_name} ({doc.code})</div>
                          </td>
                          <td className="py-3 text-slate-600">{doc.room_no || '-'}</td>
                          <td className="py-3 text-xs text-slate-600">{doc.timing_slot}</td>
                          <td className="py-3 text-center font-semibold text-amber-600">{doc.waiting_count}</td>
                          <td className="py-3 text-center font-semibold text-emerald-600">{doc.checked_count}</td>
                          <td className="py-3 text-right">
                            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${doc.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                              {doc.is_available ? 'Available' : 'Off Duty'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Tokens */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600" />
                    Recent Tokens
                  </h2>
                  <Link to="/tokens" className="text-xs font-semibold text-emerald-600 hover:underline">View All</Link>
                </div>
                <div className="space-y-3">
                  {recentTokens.length === 0 ? (
                    <p className="text-xs text-slate-400">No tokens issued today.</p>
                  ) : recentTokens.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">{t.token_code}</span>
                          <span className="text-sm font-semibold text-slate-800">{t.patient_name}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{t.doctor_name}</p>
                      </div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        t.status === 'Checked' ? 'bg-emerald-100 text-emerald-700' :
                        t.status === 'In Consultation' ? 'bg-blue-100 text-blue-700' :
                        t.status === 'Cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {t.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
