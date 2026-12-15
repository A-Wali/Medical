import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

export const defaultLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 68" fill="none">
  <rect x="4" y="6" width="56" height="56" rx="14" fill="#059669"/>
  <path d="M32 18V50M16 34H48" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
  <text x="72" y="34" font-family="Poppins, sans-serif" font-size="22" font-weight="700" fill="#064E3B">GreenCare</text>
  <text x="73" y="52" font-family="Poppins, sans-serif" font-size="11" font-weight="600" letter-spacing="1.8" fill="#059669">CLINIC &amp; OPD</text>
</svg>`;

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gc_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('gc_token') || '');
  const [settings, setSettings] = useState({
    clinic_name: 'GreenCare Clinic & OPD',
    tagline: 'Compassionate Care, Modern Medicine',
    address: 'Plot 14, Block C, Gulshan-e-Iqbal, Karachi',
    phone: '021-34812345',
    email: 'info@greencare.pk',
    logo_url: '',
    currency: 'Rs.',
    slip_header_note: 'Please keep this slip for your turn.',
    slip_footer_note: 'Thank you for visiting GreenCare Clinic.',
    show_doctor_fee_on_slip: 1,
    show_vitals_on_rx: 1
  });

  const apiFetch = async (url, options = {}) => {
    const headers = { ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!(options.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      logout();
      throw new Error('Session expired. Please log in again.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const login = (newToken, newUser) => {
    localStorage.setItem('gc_token', newToken);
    localStorage.setItem('gc_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('gc_token');
    localStorage.removeItem('gc_user');
    setToken('');
    setUser(null);
  };

  const hasPermission = (perm) => {
    if (!user) return false;
    if (user.role === 'Super Admin') return true;
    return Boolean(user.permissions?.[perm]);
  };

  return (
    <AppContext.Provider value={{ user, token, settings, setSettings, fetchSettings, login, logout, apiFetch, hasPermission }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
