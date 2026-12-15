import React, { useEffect, useState } from 'react';
import { FileDown, Printer, MessageCircle, Search } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

export default function Reports() {
  const { apiFetch, settings } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(today);
  const [waPhone, setWaPhone] = useState('');
  const [search, setSearch] = useState('');
  const [opdRows, setOpdRows] = useState([]);
  const [feeRows, setFeeRows] = useState([]);
  const [expensesData, setExpensesData] = useState({ expenses: [], summary: {} });
  const [payoutRows, setPayoutRows] = useState([]);
  const [referralRows, setReferralRows] = useState([]);

  const loadReports = async () => {
    const [opd, fee, exp, pay, ref] = await Promise.all([
      apiFetch(`/api/reports/doctor-opd?start_date=${start}&end_date=${end}`),
      apiFetch(`/api/reports/fee-collection?start_date=${start}&end_date=${end}`),
      apiFetch(`/api/expenses?start_date=${start}&end_date=${end}`).catch(() => ({ expenses: [], summary: {} })),
      apiFetch('/api/payouts').catch(() => []),
      apiFetch('/api/referrals').catch(() => []),
    ]);
    setOpdRows(opd || []);
    setFeeRows(fee || []);
    setExpensesData(exp || { expenses: [], summary: {} });
    setPayoutRows(Array.isArray(pay) ? pay : []);
    setReferralRows(Array.isArray(ref) ? ref : []);
  };

  useEffect(() => { loadReports(); }, []);

  const downloadPdf = (title, head, body, filename) => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(`${settings.clinic_name || 'GreenCare Clinic'} - ${title}`, 14, 16);
    doc.setFontSize(10);
    doc.text(`Period: ${start} to ${end}`, 14, 23);
    autoTable(doc, { startY: 28, head: [head], body });
    doc.save(`${filename}-${start}-to-${end}.pdf`);
  };

  const printSection = (title, head, body) => {
    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    const rowsHtml = body.map(r => `<tr>${r.map(c => `<td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;">${c}</td>`).join('')}</tr>`).join('');
    win.document.write(`
      <html><head><title>${title}</title></head>
      <body style="font-family:sans-serif;padding:24px;color:#0f172a;">
        <h2 style="margin:0 0 4px;">${settings.clinic_name || 'GreenCare Clinic'} — ${title}</h2>
        <p style="margin:0 0 16px;color:#64748b;font-size:12px;">Period: ${start} to ${end}</p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead><tr>${head.map(h => `<th style="text-align:left;padding:8px 10px;border-bottom:2px solid #cbd5e1;">${h}</th>`).join('')}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  const sendWhatsApp = (title, summaryLines, pdfArgs) => {
    if (pdfArgs) downloadPdf(...pdfArgs);
    const cleanPhone = (waPhone || settings.phone || '').replace(/[^0-9]/g, '');
    const text = `*${settings.clinic_name || 'GreenCare Clinic'} - ${title}*\nPeriod: ${start} to ${end}\n\n${summaryLines.join('\n')}`;
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const cur = settings.currency || 'Rs.';

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <Header
        title="Clinic Reports & Offline PDF Export"
        subtitle="Individual print, PDF download & 1-click WhatsApp sharing"
        actions={
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold">
            <Printer className="w-4 h-4" /> Print All
          </button>
        }
      />

      <main className="p-6 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-wrap items-end gap-3 print:hidden">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date</label>
            <input type="date" value={start} onChange={e => setStart(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">End Date</label>
            <input type="date" value={end} onChange={e => setEnd(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm" />
          </div>
          <button onClick={loadReports} className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-semibold">Apply Filter</button>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Live search in reports..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-sm w-56"
            />
          </div>
          <div className="ml-auto">
            <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number (with country code, e.g. 923001234567)</label>
            <input
              type="text"
              placeholder="e.g. 923001234567"
              value={waPhone}
              onChange={e => setWaPhone(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm w-64"
            />
          </div>
        </div>

        {/* 1. Doctor-Wise OPD Summary */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Doctor-Wise OPD Summary</h2>
            <div className="flex items-center gap-2 print:hidden">
              <button onClick={() => printSection('Doctor-Wise OPD Summary', ['Doctor', 'Code', 'Total', 'Checked', 'Waiting', 'Cancelled', 'Fee'], opdRows.map(r => [r.name, r.code, r.total_tokens, r.checked_count, r.waiting_count, r.cancelled_count, `${cur} ${r.total_fee}`]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button onClick={() => downloadPdf('Doctor-Wise OPD Summary', ['Doctor', 'Code', 'Total', 'Checked', 'Waiting', 'Cancelled', 'Fee'], opdRows.map(r => [r.name, r.code, r.total_tokens, r.checked_count, r.waiting_count, r.cancelled_count, `${cur} ${r.total_fee}`]), 'doctor-opd-report')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><FileDown className="w-3.5 h-3.5" /> PDF</button>
              <button onClick={() => sendWhatsApp('Doctor-Wise OPD Summary', opdRows.map(r => `• ${r.name}: ${r.total_tokens} tokens (${r.checked_count} checked) — ${cur} ${r.total_fee}`), ['Doctor-Wise OPD Summary', ['Doctor', 'Code', 'Total', 'Checked', 'Waiting', 'Cancelled', 'Fee'], opdRows.map(r => [r.name, r.code, r.total_tokens, r.checked_count, r.waiting_count, r.cancelled_count, `${cur} ${r.total_fee}`]), 'doctor-opd-report'])} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Doctor</th>
                <th className="pb-2.5 text-center">Total Tokens</th>
                <th className="pb-2.5 text-center">Checked</th>
                <th className="pb-2.5 text-center">Waiting</th>
                <th className="pb-2.5 text-center">Cancelled</th>
                <th className="pb-2.5 text-right">Fee Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {opdRows.filter(r => !search.trim() || `${r.name} ${r.code}`.toLowerCase().includes(search.toLowerCase())).map(r => (
                <tr key={r.id}>
                  <td className="py-3 font-semibold text-slate-800">{r.name} <span className="text-xs text-slate-400">({r.code})</span></td>
                  <td className="py-3 text-center">{r.total_tokens}</td>
                  <td className="py-3 text-center text-emerald-700 font-semibold">{r.checked_count}</td>
                  <td className="py-3 text-center text-amber-600">{r.waiting_count}</td>
                  <td className="py-3 text-center text-red-600">{r.cancelled_count}</td>
                  <td className="py-3 text-right font-bold">{cur} {Number(r.total_fee).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 2. Daily Fee Collection */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Daily Fee Collection</h2>
            <div className="flex items-center gap-2 print:hidden">
              <button onClick={() => printSection('Daily Fee Collection', ['Date', 'Tokens', 'Waived', 'Collected'], feeRows.map(r => [r.date, r.tokens_count, r.waived_count, `${cur} ${r.collected_amount}`]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button onClick={() => downloadPdf('Daily Fee Collection', ['Date', 'Tokens', 'Waived', 'Collected'], feeRows.map(r => [r.date, r.tokens_count, r.waived_count, `${cur} ${r.collected_amount}`]), 'fee-collection-report')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><FileDown className="w-3.5 h-3.5" /> PDF</button>
              <button onClick={() => sendWhatsApp('Daily Fee Collection', feeRows.map(r => `• ${r.date}: ${r.tokens_count} tokens — ${cur} ${r.collected_amount}`), ['Daily Fee Collection', ['Date', 'Tokens', 'Waived', 'Collected'], feeRows.map(r => [r.date, r.tokens_count, r.waived_count, `${cur} ${r.collected_amount}`]), 'fee-collection-report'])} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Date</th>
                <th className="pb-2.5 text-center">Tokens</th>
                <th className="pb-2.5 text-center">Waived</th>
                <th className="pb-2.5 text-right">Collected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {feeRows.map(r => (
                <tr key={r.date}>
                  <td className="py-3 font-medium text-slate-800">{r.date}</td>
                  <td className="py-3 text-center">{r.tokens_count}</td>
                  <td className="py-3 text-center">{r.waived_count}</td>
                  <td className="py-3 text-right font-bold text-emerald-700">{cur} {Number(r.collected_amount).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 3. Clinic Expenses & Net Profit */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Clinic Expenses &amp; Net Profit</h2>
              <p className="text-xs text-slate-500">
                Income: {cur} {Number(expensesData.summary?.income || 0).toLocaleString()} | Payouts: {cur} {Number(expensesData.summary?.payouts || 0).toLocaleString()} | Expenses: {cur} {Number(expensesData.summary?.expenses || 0).toLocaleString()} | <strong className="text-emerald-700">Net: {cur} {Number(expensesData.summary?.net_profit || 0).toLocaleString()}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <button onClick={() => printSection('Clinic Expenses', ['Date', 'Category', 'Title', 'Amount'], (expensesData.expenses || []).map(e => [e.expense_date, e.category, e.title, `${cur} ${e.amount}`]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button onClick={() => downloadPdf('Clinic Expenses', ['Date', 'Category', 'Title', 'Amount'], (expensesData.expenses || []).map(e => [e.expense_date, e.category, e.title, `${cur} ${e.amount}`]), 'clinic-expenses-report')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><FileDown className="w-3.5 h-3.5" /> PDF</button>
              <button onClick={() => sendWhatsApp('Clinic Expenses & Net Profit', [
                `Income: ${cur} ${expensesData.summary?.income || 0}`,
                `Payouts: ${cur} ${expensesData.summary?.payouts || 0}`,
                `Expenses: ${cur} ${expensesData.summary?.expenses || 0}`,
                `Net Profit: ${cur} ${expensesData.summary?.net_profit || 0}`
              ], ['Clinic Expenses', ['Date', 'Category', 'Title', 'Amount'], (expensesData.expenses || []).map(e => [e.expense_date, e.category, e.title, `${cur} ${e.amount}`]), 'clinic-expenses-report'])} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Date</th>
                <th className="pb-2.5">Category</th>
                <th className="pb-2.5">Title</th>
                <th className="pb-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(expensesData.expenses || []).map(e => (
                <tr key={e.id}>
                  <td className="py-2.5 text-slate-700">{e.expense_date}</td>
                  <td className="py-2.5 text-xs font-semibold text-slate-600">{e.category}</td>
                  <td className="py-2.5 text-slate-800">{e.title}</td>
                  <td className="py-2.5 text-right font-bold text-red-600">{cur} {Number(e.amount).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 4. Doctor Payouts */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Doctor Payouts Ledger</h2>
            <div className="flex items-center gap-2 print:hidden">
              <button onClick={() => printSection('Doctor Payouts', ['Doctor', 'Period', 'Patients', 'Amount', 'Status'], payoutRows.map(p => [p.doctor_name, `${p.period_start} to ${p.period_end}`, p.patients_count, `${cur} ${p.net_amount}`, p.status]))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button onClick={() => downloadPdf('Doctor Payouts', ['Doctor', 'Period', 'Patients', 'Amount', 'Status'], payoutRows.map(p => [p.doctor_name, `${p.period_start} to ${p.period_end}`, p.patients_count, `${cur} ${p.net_amount}`, p.status]), 'doctor-payouts-report')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><FileDown className="w-3.5 h-3.5" /> PDF</button>
              <button onClick={() => sendWhatsApp('Doctor Payouts', payoutRows.slice(0, 10).map(p => `• ${p.doctor_name} (${p.period_start}): ${cur} ${p.net_amount} [${p.status}]`), ['Doctor Payouts', ['Doctor', 'Period', 'Patients', 'Amount', 'Status'], payoutRows.map(p => [p.doctor_name, `${p.period_start} to ${p.period_end}`, p.patients_count, `${cur} ${p.net_amount}`, p.status]), 'doctor-payouts-report'])} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Doctor</th>
                <th className="pb-2.5">Period</th>
                <th className="pb-2.5 text-center">Patients</th>
                <th className="pb-2.5 text-right">Net Payout</th>
                <th className="pb-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payoutRows.map(p => (
                <tr key={p.id}>
                  <td className="py-2.5 font-semibold text-slate-800">{p.doctor_name}</td>
                  <td className="py-2.5 text-xs text-slate-600">{p.period_start} → {p.period_end}</td>
                  <td className="py-2.5 text-center">{p.patients_count}</td>
                  <td className="py-2.5 text-right font-bold text-emerald-700">{cur} {Number(p.net_amount).toLocaleString()}</td>
                  <td className="py-2.5 text-right text-xs font-semibold">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 5. Referrals */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-base font-bold text-slate-900">Referrals Report</h2>
            <div className="flex items-center gap-2 print:hidden">
              <button onClick={() => printSection('Referrals Report', ['Patient', 'From Doctor', 'Referred To', 'Reason'], referralRows.map(r => [r.patient_name, r.from_doctor_name, r.referred_to_doctor || r.referred_to_hospital, r.reason || '-']))} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Printer className="w-3.5 h-3.5" /> Print</button>
              <button onClick={() => downloadPdf('Referrals Report', ['Patient', 'From Doctor', 'Referred To', 'Reason'], referralRows.map(r => [r.patient_name, r.from_doctor_name, r.referred_to_doctor || r.referred_to_hospital, r.reason || '-']), 'referrals-report')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"><FileDown className="w-3.5 h-3.5" /> PDF</button>
              <button onClick={() => sendWhatsApp('Referrals Report', referralRows.slice(0, 10).map(r => `• ${r.patient_name} → ${r.referred_to_doctor || r.referred_to_hospital}`), ['Referrals Report', ['Patient', 'From Doctor', 'Referred To', 'Reason'], referralRows.map(r => [r.patient_name, r.from_doctor_name, r.referred_to_doctor || r.referred_to_hospital, r.reason || '-']), 'referrals-report'])} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold"><MessageCircle className="w-3.5 h-3.5" /> WhatsApp</button>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100">
                <th className="pb-2.5">Patient</th>
                <th className="pb-2.5">From Doctor</th>
                <th className="pb-2.5">Referred To</th>
                <th className="pb-2.5">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {referralRows.map(r => (
                <tr key={r.id}>
                  <td className="py-2.5 font-semibold text-slate-800">{r.patient_name}</td>
                  <td className="py-2.5 text-slate-600">{r.from_doctor_name}</td>
                  <td className="py-2.5 text-emerald-700 font-medium">{r.referred_to_doctor || r.referred_to_hospital}</td>
                  <td className="py-2.5 text-xs text-slate-500">{r.reason || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
