import { useState, useEffect } from 'react';
import { Zap, Play, Square, Clock, Battery, Activity, Thermometer, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRealtimeVoltage, useSessionTimer } from '../hooks/useCharging';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import { supabase } from '../services/supabaseClient';
import Card, { CardHeader } from '../components/Card';
import BatteryGauge from '../components/BatteryGauge';
import ChargingBar from '../components/ChargingBar';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Charging() {
  const { user, addToast } = useApp();
  
  // Realtime Supabase Hook
  const { liveStatus } = useSupabaseRealtime();
  
  const isCharging = (liveStatus?.charging === true || liveStatus?.charging == 1) && 
    (liveStatus?.rfid === user?.uid || liveStatus?.username?.toUpperCase() === user?.name?.toUpperCase() || user?.role === 'admin');
  const { voltage, current, power, history } = useRealtimeVoltage(isCharging);
  const [loading, setLoading] = useState(false);
  const [batteryPct, setBatteryPct] = useState(34);
  const [durationSeconds, setDurationSeconds] = useState(0);

  // Timer logic + track session start
  useEffect(() => {
    if (!isCharging) {
      setDurationSeconds(0);
      return;
    }
    // Mark session start
    if (!localStorage.getItem('ev_session_start')) {
      localStorage.setItem('ev_session_start', new Date().toISOString());
    }
    const int = setInterval(() => {
      setDurationSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(int);
  }, [isCharging]);

  const displayTime = isCharging 
    ? [Math.floor(durationSeconds/3600), Math.floor(durationSeconds%3600/60), durationSeconds%60].map(v => v.toString().padStart(2,'0')).join(':')
    : "00:00:00";

  const status = isCharging ? 'Charging' : 'Idle';

  // Update Battery Percent while charging
  useEffect(() => {
    if (isCharging) {
      setBatteryPct(p => Math.min(100, p + 0.03));
    }
  }, [voltage, isCharging]);

  // Actions can call real APIs in future, mock for now
  const startCharge = async () => { 
    addToast('Please scan RFID at the station to start charging', 'info'); 
  };
  const stopCharge = async () => { 
    if (user && user.uid) {
      setLoading(true);
      try {
        // Write charging_history record
        const sessionStart = localStorage.getItem('ev_session_start');
        if (sessionStart) {
          const startTime = new Date(sessionStart);
          const endTime = new Date();
          const durationMs = endTime - startTime;
          const durationMin = Math.round(durationMs / 60000);
          const energyUsed = parseFloat(((durationMin / 60) * (power || 12.5)).toFixed(2));

          await supabase.from('charging_history').insert([{
            username: user.name || liveStatus?.username,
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
        addToast('Charging stopped successfully', 'success');
      } catch (err) {
        console.error('Stop charge error:', err);
        addToast('Failed to stop charging', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Live Charging</h1>
        <p className="text-sm text-textSecondary mt-1">Real-time charging control & monitoring via Supabase WebSocket</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main control */}
        <Card className="p-6 flex flex-col items-center gap-6 relative overflow-hidden" glow={isCharging}>
          {isCharging && <div className="absolute inset-0 bg-[#00FFAB05] animate-pulse pointer-events-none"></div>}
          <div className="text-center relative z-10">
            <div className={`text-xs font-semibold uppercase tracking-widest ${isCharging ? 'text-[#00FFAB]' : 'text-textSecondary'}`}>
              {isCharging ? '● CHARGING IN PROGRESS' : '○ STATION IDLE'}
            </div>
          </div>
          
          <div className="relative z-10">
            <BatteryGauge percent={batteryPct} voltage={voltage} status={status} size={210} />
          </div>
          
          <div className="w-full relative z-10">
            <ChargingBar percent={batteryPct} status={status} />
          </div>

          {/* Control button */}
          <button
            onClick={isCharging ? stopCharge : startCharge}
            disabled={loading || !isCharging}
            className={`relative z-10
              w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-base transition-all duration-300
              ${isCharging 
                ? 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30' 
                : 'bg-surface text-textSecondary border border-border'
              }
              disabled:opacity-50 disabled:cursor-not-allowed
            `}
            style={isCharging ? {
              boxShadow: '0 0 15px #ef444433',
            } : {}}
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : isCharging ? (
              <><Square className="w-5 h-5" /> Stop Charging</>
            ) : (
              <><Zap className="w-5 h-5" fill="currentColor" /> Waiting for RFID Scan...</>
            )}
          </button>

          {isCharging && liveStatus?.charger_id && (
            <div className="w-full p-3 rounded-xl bg-[#00FFAB0A] border border-[#00FFAB22] text-center relative z-10">
              <div className="text-xs text-textSecondary mb-1">Charger ID</div>
              <div className="font-mono text-xs text-[#00FFAB]">{liveStatus.charger_id}</div>
            </div>
          )}
        </Card>

        {/* Metrics */}
        <div className="lg:col-span-2 space-y-4">
          {/* Live metrics row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Voltage', value: `${voltage.toFixed(1)}`, unit: 'V', icon: Zap, color: '#00FFAB' },
              { label: 'Current', value: `${current.toFixed(1)}`, unit: 'A', icon: Activity, color: '#60A5FA' },
              { label: 'Power', value: power.toFixed(1), unit: 'kW', icon: Battery, color: '#A78BFA' },
              { label: 'Session Time', value: displayTime, unit: '', icon: Clock, color: '#FCD34D' },
            ].map(({ label, value, unit, icon: Icon, color }) => (
              <div key={label} className="rounded-2xl border border-border bg-surface p-4 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-textSecondary uppercase tracking-widest">{label}</span>
                  <Icon className="w-3.5 h-3.5" style={{ color }} />
                </div>
                <div className="font-display font-bold text-xl drop-shadow-[0_0_8px_currentColor]" style={{ color }}>
                  {value}<span className="text-sm font-normal text-textSecondary ml-1">{unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic graphs */}
          <Card className="p-5">
            <CardHeader title="Real-time Telemetry" subtitle={`Live animated updates via WebSocket`} icon={Activity} />
            <div className="mt-4" style={{ height: 220 }}>
              {isCharging ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVoltage" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00FFAB" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#00FFAB" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.6}/>
                        <stop offset="95%" stopColor="#60A5FA" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4A" opacity={0.5} vertical={false} />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#8BA3B8' }} stroke="#4A5A6A" />
                    <YAxis yAxisId="left" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#8BA3B8' }} stroke="#00FFAB" />
                    <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#8BA3B8' }} stroke="#60A5FA" />
                    <Tooltip
                      contentStyle={{ background: '#243040', border: '1px solid #2A3A4A', borderRadius: 12, fontSize: 12 }}
                      labelStyle={{ color: '#8BA3B8' }}
                      cursor={{ stroke: '#00FFAB', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />
                    <Area yAxisId="left" type="monotone" dataKey="voltage" stroke="#00FFAB" fillOpacity={1} fill="url(#colorVoltage)" strokeWidth={2} isAnimationActive={false} />
                    <Area yAxisId="right" type="monotone" dataKey="current" stroke="#60A5FA" fillOpacity={1} fill="url(#colorCurrent)" strokeWidth={2} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-textSecondary opacity-50">
                  <Activity className="w-8 h-8 mb-2" />
                  <p>Telemetry paused. Station is idle.</p>
                </div>
              )}
            </div>
          </Card>

          {/* System status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Charge State', value: isCharging ? 'ON' : 'OFF', icon: Zap, ok: isCharging },
              { label: 'Temperature', value: '42°C', icon: Thermometer, ok: true },
              { label: 'IoT Signal', value: '−68 dBm', icon: Wifi, ok: true },
            ].map(({ label, value, icon: Icon, ok }) => (
              <div key={label} className="rounded-2xl border border-border bg-surface p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${ok ? 'bg-[#00FFAB15] border border-[#00FFAB33]' : 'bg-border'}`}>
                  <Icon className="w-4.5 h-4.5" style={{ color: ok ? '#00FFAB' : '#8BA3B8' }} />
                </div>
                <div>
                  <div className="text-xs text-textSecondary">{label}</div>
                  <div className={`text-sm font-bold font-mono ${ok ? 'text-[#00FFAB] drop-shadow-[0_0_5px_currentColor]' : 'text-textSecondary'}`}>{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
