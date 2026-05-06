import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

const AppContext = createContext(null);

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('ev_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('ev_theme') || 'dark');
  const [toasts, setToasts] = useState([]);
  const [chargingSession, setChargingSession] = useState(null);

  const login = useCallback((userData, token) => {
    setUser(userData);
    localStorage.setItem('ev_user', JSON.stringify(userData));
    localStorage.setItem('ev_token', token);
  }, []);

  const logout = useCallback(async () => {
    if (user && user.uid) {
      try {
        // Write a charging_history record if session was active
        const sessionStart = localStorage.getItem('ev_session_start');
        if (sessionStart) {
          const startTime = new Date(sessionStart);
          const endTime = new Date();
          const durationMs = endTime - startTime;
          const durationMin = Math.round(durationMs / 60000);
          const energyUsed = parseFloat(((durationMin / 60) * 12.5).toFixed(2)); // ~12.5kW avg

          await supabase.from('charging_history').insert([{
            username: user.name,
            rfid: user.uid,
            start_time: startTime.toISOString(),
            end_time: endTime.toISOString(),
            duration: durationMin,
            units_used: energyUsed,
            cost: parseFloat((energyUsed * 0.15).toFixed(2)),
          }]);
          localStorage.removeItem('ev_session_start');
        }

        await supabase
          .from('live_status')
          .update({ charging: false })
          .eq('rfid', user.uid)
          .eq('charging', true);
      } catch (err) {
        console.error('Failed to stop charging on logout', err);
      }
    }

    setUser(null);
    setChargingSession(null);
    localStorage.removeItem('ev_user');
    localStorage.removeItem('ev_token');
  }, [user]);

  const toggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      localStorage.setItem('ev_theme', next);
      return next;
    });
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <AppContext.Provider value={{
      user, login, logout,
      theme, toggleTheme,
      toasts, addToast, removeToast,
      chargingSession, setChargingSession,
    }}>
      {children}
    </AppContext.Provider>
  );
}
