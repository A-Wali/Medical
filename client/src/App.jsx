import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TokenDesk from './pages/TokenDesk';
import QueueDisplay from './pages/QueueDisplay';
import Patients from './pages/Patients';
import Consultation from './pages/Consultation';
import Doctors from './pages/Doctors';
import Referrals from './pages/Referrals';
import Staff from './pages/Staff';
import Payouts from './pages/Payouts';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[#F4F8F6]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">{children}</div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/queue-display" element={<QueueDisplay />} />

          <Route path="/" element={<ProtectedRoute perm="dashboard"><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
          <Route path="/tokens" element={<ProtectedRoute perm="tokens"><AppLayout><TokenDesk /></AppLayout></ProtectedRoute>} />
          <Route path="/patients" element={<ProtectedRoute perm="patients"><AppLayout><Patients /></AppLayout></ProtectedRoute>} />
          <Route path="/consultation" element={<ProtectedRoute perm="consultation"><AppLayout><Consultation /></AppLayout></ProtectedRoute>} />
          <Route path="/doctors" element={<ProtectedRoute perm="doctors"><AppLayout><Doctors /></AppLayout></ProtectedRoute>} />
          <Route path="/referrals" element={<ProtectedRoute perm="referrals"><AppLayout><Referrals /></AppLayout></ProtectedRoute>} />
          <Route path="/staff" element={<ProtectedRoute perm="staff"><AppLayout><Staff /></AppLayout></ProtectedRoute>} />
          <Route path="/payouts" element={<ProtectedRoute perm="payouts"><AppLayout><Payouts /></AppLayout></ProtectedRoute>} />
          <Route path="/expenses" element={<ProtectedRoute perm="payouts"><AppLayout><Expenses /></AppLayout></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute perm="reports"><AppLayout><Reports /></AppLayout></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute perm="settings"><AppLayout><Settings /></AppLayout></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
