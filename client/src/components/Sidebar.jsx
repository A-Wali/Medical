import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, Tv, Users, Stethoscope, UserCheck,
  ArrowRightLeft, BadgeDollarSign, Wallet, FileBarChart2, Settings, LogOut, UserCog
} from 'lucide-react';
import { useApp, defaultLogoSvg } from '../context/AppContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard' },
  { to: '/tokens', label: 'Token Desk', icon: Ticket, perm: 'tokens' },
  { to: '/queue-display', label: 'Queue Screen', icon: Tv, perm: 'queue_display', external: true },
  { to: '/patients', label: 'Patients', icon: Users, perm: 'patients' },
  { to: '/consultation', label: 'Consultation & Rx', icon: Stethoscope, perm: 'consultation' },
  { to: '/doctors', label: 'Doctors & Timings', icon: UserCheck, perm: 'doctors' },
  { to: '/referrals', label: 'Referrals', icon: ArrowRightLeft, perm: 'referrals' },
  { to: '/staff', label: 'Staff & Salaries', icon: UserCog, perm: 'staff' },
  { to: '/payouts', label: 'Doctor Payouts', icon: BadgeDollarSign, perm: 'payouts' },
  { to: '/expenses', label: 'Finance & Expenses', icon: Wallet, perm: 'payouts' },
  { to: '/reports', label: 'Reports', icon: FileBarChart2, perm: 'reports' },
  { to: '/settings', label: 'Settings & Backups', icon: Settings, perm: 'settings' }
];

export default function Sidebar() {
  const { settings, user, logout, hasPermission } = useApp();

  return (
    <aside className="w-64 bg-gradient-to-b from-emerald-950 via-emerald-900 to-emerald-800 text-white flex flex-col h-screen sticky top-0 print:hidden shadow-xl">
      <div className="p-4 border-b border-emerald-800/70 flex items-center justify-center">
        <div className="bg-white rounded-xl px-3 py-2 w-full flex items-center gap-2.5 shadow-sm">
          <img
            src={settings.logo_url || '/logo.jpg'}
            alt={settings.clinic_name || 'Ishtiaq Medical Center'}
            className="h-11 w-11 object-cover object-top rounded-full border-2 border-emerald-600 shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-emerald-900 leading-tight truncate">
              {settings.clinic_name || 'Ishtiaq Medical Center'}
            </div>
            <div className="text-[10px] font-medium text-emerald-600 truncate">OPD &amp; Clinic System</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.filter(item => hasPermission(item.perm)).map(item => {
          const Icon = item.icon;
          if (item.external) {
            return (
              <a
                key={item.to}
                href={item.to}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-emerald-100 hover:bg-white/10 hover:text-white transition"
              >
                <Icon className="w-4 h-4 text-emerald-300" />
                <span>{item.label}</span>
              </a>
            );
          }
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-950/30'
                    : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-emerald-800/70 bg-emerald-950/40">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-emerald-300 font-medium">{user?.role}</p>
          </div>
          <button
            onClick={logout}
            title="Logout"
            className="p-2 text-emerald-200 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
