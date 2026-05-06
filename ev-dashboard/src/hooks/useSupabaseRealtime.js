import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';

/**
 * Build charging session history from logs table when charging_history is empty.
 * Pairs "Charging Started" and "Charging Stopped" log entries into sessions.
 */
function buildHistoryFromLogs(logs) {
  if (!logs || logs.length === 0) return [];

  // Sort logs by created_at ascending to pair start/stop
  const parse = (str) => {
    if (!str) return 0;
    const normalized = (str.includes('Z') || str.includes('+')) ? str : str.replace(' ', 'T') + 'Z';
    return new Date(normalized).getTime();
  };
  const sorted = [...logs].sort((a, b) => parse(a.created_at) - parse(b.created_at));
  const sessions = [];
  const openSessions = {}; // keyed by username

  for (const log of sorted) {
    const action = (log.action || '').toLowerCase();
    const key = log.username || log.rfid || 'unknown';

    if (action.includes('started')) {
      openSessions[key] = log;
    } else if (action.includes('stopped') && openSessions[key]) {
      const startLog = openSessions[key];
      const startTime = new Date(parse(startLog.created_at));
      const endTime = new Date(parse(log.created_at));
      const durationMs = endTime - startTime;
      const durationMin = Math.max(1, Math.round(durationMs / 60000));
      const energyUsed = parseFloat(((durationMin / 60) * 12.5).toFixed(2));

      sessions.push({
        id: `LOG-${startLog.id}-${log.id}`,
        username: log.username || startLog.username,
        rfid: log.rfid || startLog.rfid,
        start_time: startLog.created_at,
        end_time: log.created_at,
        duration: durationMin,
        units_used: energyUsed,
        cost: parseFloat((energyUsed * 0.15).toFixed(2)),
        source: 'logs', // marker that this was derived from logs
      });
      delete openSessions[key];
    }
  }

  // Return newest first
  return sessions.reverse();
}

export function useSupabaseRealtime(user) {
  const [liveStatus, setLiveStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [chargingHistory, setChargingHistory] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initial fetches
    const fetchInitialData = async () => {
      try {
        const [statusRes, logsRes] = await Promise.all([
          supabase.from('live_status').select('*').order('id', { ascending: false }).limit(1),
          supabase.from('logs').select('*').order('created_at', { ascending: false }).limit(50),
        ]);

        // Fetch charging_history separately
        let historyRes = await supabase.from('charging_history').select('*').order('id', { ascending: false }).limit(50);
        
        if (statusRes.error) console.error('Supabase live_status error (RLS issue?):', statusRes.error);
        if (logsRes.error) console.error('Supabase logs error:', logsRes.error);
        if (historyRes.error) console.error('Supabase charging_history error:', historyRes.error);

        console.log('[Supabase] live_status rows:', statusRes.data?.length, statusRes.data);
        console.log('[Supabase] logs rows:', logsRes.data?.length);
        console.log('[Supabase] charging_history rows:', historyRes.data?.length);

        // Safely extract the first row for live_status
        if (statusRes.data && statusRes.data.length > 0) setLiveStatus(statusRes.data[0]);
        if (logsRes.data) setLogs(logsRes.data);

        // Use charging_history if it has data, otherwise derive from logs
        if (historyRes.data && historyRes.data.length > 0) {
          setChargingHistory(historyRes.data);
        } else if (logsRes.data && logsRes.data.length > 0) {
          console.log('[Supabase] charging_history is empty, building from logs...');
          const derived = buildHistoryFromLogs(logsRes.data);
          console.log('[Supabase] derived', derived.length, 'sessions from logs');
          setChargingHistory(derived);
        }

        setIsConnected(true);
      } catch (err) {
        console.error('Error fetching initial data from Supabase:', err);
      }
    };

    fetchInitialData();

    // Realtime subscriptions
    const liveStatusChannel = supabase
      .channel('public:live_status')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'live_status' }, payload => {
        setLiveStatus(payload.new);
      })
      .subscribe();

    const logsChannel = supabase
      .channel('public:logs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'logs' }, payload => {
        if (payload.eventType === 'INSERT') {
          setLogs(current => {
            const updated = [payload.new, ...current].slice(0, 50);
            return updated;
          });
        } else {
          // If UPDATE/DELETE, just trigger a re-fetch to be safe
          supabase.from('logs').select('*').order('created_at', { ascending: false }).limit(50).then(res => {
            if (res.data) setLogs(res.data);
          });
        }
      })
      .subscribe();

    const historyChannel = supabase
      .channel('public:charging_history')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'charging_history' }, payload => {
        supabase.from('charging_history').select('*').order('id', { ascending: false }).limit(50).then(res => {
            if (res.data) setChargingHistory(res.data);
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(liveStatusChannel);
      supabase.removeChannel(logsChannel);
      supabase.removeChannel(historyChannel);
    };
  }, []);

  // Re-derive history from logs when logs update and charging_history is from logs
  useEffect(() => {
    if (chargingHistory.length > 0 && chargingHistory[0]?.source === 'logs' && logs.length > 0) {
      const derived = buildHistoryFromLogs(logs);
      if (derived.length !== chargingHistory.length) {
        setChargingHistory(derived);
      }
    }
  }, [logs]);

  return { liveStatus, logs, chargingHistory, isConnected };
}
