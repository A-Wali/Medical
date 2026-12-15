import React, { useEffect, useState } from 'react';
import { Tv, Clock, Play, CheckCircle2 } from 'lucide-react';
import { defaultLogoSvg } from '../context/AppContext';

export default function QueueDisplay() {
  const [data, setData] = useState({ board: [], settings: {}, date: '' });
  const [busyId, setBusyId] = useState(null);

  const loadBoard = async () => {
    try {
      const res = await fetch('/api/tokens/queue-display');
      if (res.ok) setData(await res.json());
    } catch {
      // ignore
    }
  };

  const updateTokenStatus = async (tokenId, status) => {
    setBusyId(tokenId);
    try {
      const authToken = localStorage.getItem('token');
      const res = await fetch(`/api/tokens/${tokenId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) await loadBoard();
    } catch {
      // ignore
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    loadBoard();
    const timer = setInterval(loadBoard, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-emerald-950 text-white p-6 flex flex-col">
      <header className="flex items-center justify-between border-b border-emerald-800 pb-4 mb-6">
        <div className="flex items-center gap-4">
          {data.settings?.logo_url ? (
            <img src={data.settings.logo_url} alt="Logo" className="h-12 bg-white rounded-xl p-1.5" />
          ) : (
            <div className="h-12 bg-white rounded-xl px-2 py-1" dangerouslySetInnerHTML={{ __html: defaultLogoSvg }} />
          )}
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Tv className="w-6 h-6 text-emerald-400" />
              OPD Waiting Area Queue
            </h1>
            <p className="text-xs text-emerald-300">Auto-refreshes every 5 seconds • {data.date}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-emerald-900/80 border border-emerald-700 px-4 py-2 rounded-xl text-sm font-mono">
          <Clock className="w-4 h-4 text-emerald-400" />
          <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 flex-1">
        {data.board.map(doc => (
          <div key={doc.id} className="bg-emerald-900/60 border border-emerald-700/70 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between border-b border-emerald-800 pb-3 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{doc.name}</h2>
                  <p className="text-xs text-emerald-300">{doc.category_name} • {doc.room_no}</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${doc.is_available ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-700 text-slate-300'}`}>
                  {doc.is_available ? 'Active' : 'Off Duty'}
                </span>
              </div>

              <div className="bg-emerald-600 rounded-xl p-4 text-center mb-4 shadow-inner">
                <div className="text-xs uppercase tracking-widest text-emerald-100 font-semibold">Now Serving</div>
                <div className="text-4xl font-mono font-bold mt-1">
                  {doc.current_token ? doc.current_token.token_code : '---'}
                </div>
                <div className="text-sm text-emerald-100 mt-1 truncate">
                  {doc.current_token ? doc.current_token.patient_name : 'Waiting for next patient'}
                </div>
                <div className="mt-3 flex items-center justify-center gap-2">
                  {doc.current_token && (
                    <button
                      onClick={() => updateTokenStatus(doc.current_token.id, 'Checked')}
                      disabled={busyId === doc.current_token.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold shadow-sm transition disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Checked
                    </button>
                  )}
                  {doc.waiting_tokens.length > 0 && (
                    <button
                      onClick={() => updateTokenStatus(doc.waiting_tokens[0].id, 'In Consultation')}
                      disabled={busyId === doc.waiting_tokens[0].id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950 text-white hover:bg-emerald-900 text-xs font-bold shadow-sm transition disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Call Next ({doc.waiting_tokens[0].token_code})
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-emerald-300 uppercase mb-2">
                  Next Waiting ({doc.waiting_count})
                </div>
                <div className="space-y-1.5">
                  {doc.waiting_tokens.length === 0 ? (
                    <p className="text-xs text-emerald-400/70">No patients waiting</p>
                  ) : doc.waiting_tokens.map(wt => (
                    <div key={wt.id} className="flex items-center justify-between bg-emerald-950/60 px-3 py-2 rounded-lg text-sm">
                      <span className="font-mono font-bold text-emerald-300">{wt.token_code}</span>
                      <span className="text-emerald-100 truncate ml-2">{wt.patient_name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
