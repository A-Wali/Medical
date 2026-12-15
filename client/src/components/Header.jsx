import React from 'react';
import { WifiOff, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Header({ title, subtitle, actions }) {
  const { settings } = useApp();
  const todayStr = new Date().toLocaleDateString('en-PK', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {actions}
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
          <span>{todayStr}</span>
        </div>
        {settings?.phone && (
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500">
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span>{settings.phone}</span>
          </div>
        )}
      </div>
    </header>
  );
}
