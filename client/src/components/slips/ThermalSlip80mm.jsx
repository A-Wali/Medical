import React from 'react';
import { useApp } from '../../context/AppContext';

export default function ThermalSlip80mm({ type, data }) {
  const { settings } = useApp();
  if (!data) return null;

  const currency = settings?.currency || 'Rs.';

  return (
    <div id="thermal-slip-80mm" className="hidden print:block bg-white text-black font-mono text-[11px] leading-snug p-1">
      {/* Header */}
      <div className="text-center border-b border-dashed border-black pb-2 mb-2">
        <div className="font-bold text-sm uppercase">{settings?.clinic_name || 'GreenCare Clinic & OPD'}</div>
        {settings?.address && <div className="text-[10px]">{settings.address}</div>}
        {settings?.phone && <div className="text-[10px]">Tel: {settings.phone}</div>}
        {settings?.slip_header_note && <div className="text-[10px] italic mt-1">{settings.slip_header_note}</div>}
      </div>

      {type === 'token' && (
        <div>
          <div className="text-center my-2">
            <div className="text-[10px] uppercase tracking-wider">OPD TOKEN</div>
            <div className="text-2xl font-bold tracking-wider border-2 border-black inline-block px-3 py-1 my-1">
              {data.token_code}
            </div>
          </div>
          <div className="space-y-0.5 text-[11px] border-t border-dashed border-black pt-2">
            <div><strong>Doctor:</strong> {data.doctor_name}</div>
            {data.room_no && <div><strong>Room:</strong> {data.room_no}</div>}
            <div><strong>Patient:</strong> {data.patient_name} ({data.mr_no})</div>
            <div><strong>Age/Sex:</strong> {data.patient_age}y / {data.patient_gender}</div>
            <div><strong>Date:</strong> {data.token_date}</div>
            {settings?.show_doctor_fee_on_slip ? (
              <div><strong>Fee:</strong> {currency} {data.fee_amount} ({data.payment_status})</div>
            ) : null}
          </div>
          {(data.bp || data.temp || data.pulse || data.weight) && (
            <div className="border-t border-dashed border-black mt-2 pt-1 text-[10px]">
              <strong>Vitals:</strong> BP {data.bp || '-'} | T {data.temp || '-'} | P {data.pulse || '-'} | Wt {data.weight || '-'}
            </div>
          )}
        </div>
      )}

      {type === 'prescription' && (
        <div>
          <div className="text-center font-bold uppercase border-b border-black pb-1 mb-1">PRESCRIPTION (Rx)</div>
          <div className="text-[10px] space-y-0.5 mb-2">
            <div><strong>Dr:</strong> {data.doctor_name}</div>
            <div><strong>Patient:</strong> {data.patient_name} ({data.mr_no})</div>
            <div><strong>Age/Sex:</strong> {data.patient_age}y / {data.patient_gender} | <strong>Date:</strong> {new Date(data.created_at).toLocaleDateString()}</div>
            {settings?.show_vitals_on_rx && (data.bp || data.temp || data.pulse) && (
              <div><strong>Vitals:</strong> BP {data.bp || '-'} | Temp {data.temp || '-'} | Pulse {data.pulse || '-'}</div>
            )}
            {data.diagnosis && <div><strong>Dx:</strong> {data.diagnosis}</div>}
          </div>
          <div className="border-t border-dashed border-black pt-1 mb-2">
            <div className="font-bold mb-1">Medicines:</div>
            {(typeof data.medicines_json === 'string' ? JSON.parse(data.medicines_json || '[]') : (data.medicines || [])).map((m, i) => (
              <div key={i} className="mb-1">
                <div>{i + 1}. {m.name} ({m.dosage})</div>
                <div className="pl-3 text-[10px]">{m.frequency} x {m.duration} {m.instructions ? `- ${m.instructions}` : ''}</div>
              </div>
            ))}
          </div>
          {data.lab_tests && <div className="text-[10px] border-t border-dashed border-black pt-1"><strong>Labs:</strong> {data.lab_tests}</div>}
          {data.advice && <div className="text-[10px] mt-1"><strong>Advice:</strong> {data.advice}</div>}
          {data.follow_up_date && <div className="text-[10px] mt-1"><strong>Follow-up:</strong> {data.follow_up_date}</div>}
        </div>
      )}

      {type === 'referral' && (
        <div>
          <div className="text-center font-bold uppercase border-b border-black pb-1 mb-1">REFERRAL SLIP</div>
          <div className="space-y-1 text-[11px]">
            <div><strong>Patient:</strong> {data.patient_name} ({data.mr_no})</div>
            <div><strong>Referred By:</strong> {data.doctor_name}</div>
            <div><strong>Type:</strong> {data.referral_type} ({data.urgency})</div>
            <div><strong>Referred To:</strong> {data.referred_to}</div>
            <div><strong>Reason:</strong> {data.reason}</div>
            <div><strong>Date:</strong> {new Date(data.created_at).toLocaleDateString()}</div>
          </div>
        </div>
      )}

      {type === 'payout' && (
        <div>
          <div className="text-center font-bold uppercase border-b border-black pb-1 mb-1">DOCTOR PAYOUT RECEIPT</div>
          <div className="space-y-1 text-[11px]">
            <div><strong>Doctor:</strong> {data.doctor_name} ({data.doctor_code})</div>
            <div><strong>Period:</strong> {data.period_start} to {data.period_end}</div>
            <div><strong>Checked Patients:</strong> {data.checked_patients_count}</div>
            <div><strong>Rate/Patient:</strong> {currency} {data.per_patient_rate}</div>
            <div className="font-bold text-sm border-y border-dashed border-black py-1 my-1">
              TOTAL PAID: {currency} {data.total_payout}
            </div>
            <div><strong>Method:</strong> {data.payment_method}</div>
            {data.reference_no && <div><strong>Ref:</strong> {data.reference_no}</div>}
            <div><strong>Paid At:</strong> {new Date(data.paid_at).toLocaleString()}</div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center border-t border-dashed border-black mt-3 pt-2 text-[10px]">
        <div>{settings?.slip_footer_note || 'Thank you for visiting GreenCare Clinic.'}</div>
      </div>
      <div className="slip-cut-feed" />
    </div>
  );
}
