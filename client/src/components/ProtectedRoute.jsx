import React from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute({ children, perm }) {
  const { user, token, hasPermission } = useApp();
  if (!token || !user) return <Navigate to="/login" replace />;
  if (perm && !hasPermission(perm)) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
          <p className="font-semibold">Access Restricted</p>
          <p className="text-sm mt-1">You do not have permission to view this module.</p>
        </div>
      </div>
    );
  }
  return children;
}
