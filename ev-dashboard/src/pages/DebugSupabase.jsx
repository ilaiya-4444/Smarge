import { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';

export default function DebugSupabase() {
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkTables() {
      const checks = {};
      
      // Check charging_history
      try {
        const res = await supabase.from('charging_history').select('*').limit(5);
        checks.charging_history = { data: res.data, error: res.error?.message, count: res.data?.length };
      } catch (e) {
        checks.charging_history = { error: e.message };
      }

      // Check logs
      try {
        const res = await supabase.from('logs').select('*').limit(5);
        checks.logs = { data: res.data, error: res.error?.message, count: res.data?.length };
      } catch (e) {
        checks.logs = { error: e.message };
      }

      // Check live_status
      try {
        const res = await supabase.from('live_status').select('*').limit(5);
        checks.live_status = { data: res.data, error: res.error?.message, count: res.data?.length };
      } catch (e) {
        checks.live_status = { error: e.message };
      }

      // Check users
      try {
        const res = await supabase.from('users').select('*').limit(5);
        checks.users = { data: res.data, error: res.error?.message, count: res.data?.length };
      } catch (e) {
        checks.users = { error: e.message };
      }

      setResults(checks);
      setLoading(false);
    }

    checkTables();
  }, []);

  return (
    <div style={{ padding: 40, color: 'white', fontFamily: 'monospace', background: '#111', minHeight: '100vh' }}>
      <h1 style={{ color: '#00FFAB', marginBottom: 20 }}>🔍 Supabase Debug Panel</h1>
      <p style={{ color: '#888', marginBottom: 30 }}>
        URL: {supabase.supabaseUrl}<br/>
        Key: {supabase.supabaseKey?.slice(0,20)}...
      </p>
      
      {loading ? (
        <p>Loading...</p>
      ) : (
        Object.entries(results).map(([table, info]) => (
          <div key={table} style={{ marginBottom: 30, padding: 20, border: '1px solid #333', borderRadius: 12, background: '#1a1a2e' }}>
            <h2 style={{ color: info.error ? '#F87171' : '#00FFAB', marginBottom: 10 }}>
              {info.error ? '❌' : '✅'} {table} — {info.count ?? 0} rows
            </h2>
            {info.error && (
              <p style={{ color: '#F87171', marginBottom: 10 }}>Error: {info.error}</p>
            )}
            {info.data && info.data.length > 0 ? (
              <pre style={{ color: '#ccc', fontSize: 12, overflow: 'auto', maxHeight: 300 }}>
                {JSON.stringify(info.data, null, 2)}
              </pre>
            ) : (
              <p style={{ color: '#888' }}>Table is empty (no rows returned)</p>
            )}
          </div>
        ))
      )}
    </div>
  );
}
