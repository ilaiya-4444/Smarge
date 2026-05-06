import { useState, useEffect } from 'react';
import { Zap, Battery, Activity, TrendingUp, History, CheckCircle, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useApp } from '../context/AppContext';
import { useRealtimeVoltage } from '../hooks/useCharging';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import Card, { StatCard, CardHeader } from '../components/Card';
import BatteryGauge from '../components/BatteryGauge';
import ChargingBar from '../components/ChargingBar';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surfaceLight border border-border rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-textSecondary mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong> {p.name === 'voltage' ? 'V' : p.name === 'power' ? 'kW' : 'A'}</p>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const { user, addToast } = useApp();
  
  // Supabase Realtime Subscription
  const { liveStatus, chargingHistory, logs } = useSupabaseRealtime();
  
  // Determine charging state based on liveStatus
  const isCharging = (liveStatus?.charging === true || liveStatus?.charging == 1) && 
    (liveStatus?.rfid === user?.uid || liveStatus?.username?.toUpperCase() === user?.name?.toUpperCase() || user?.role === 'admin');
  const { voltage, current, power, history } = useRealtimeVoltage(isCharging);
  const [loading, setLoading] = useState(true);
  const [batteryPercent, setBatteryPercent] = useState(67);
  
  // Timer State
  const [durationSeconds, setDurationSeconds] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  // Update battery percentage over time while charging
  useEffect(() => {
    setBatteryPercent(prev => {
      const next = prev + (isCharging ? 0.05 : 0);
      return Math.min(100, next);
    });
  }, [voltage, isCharging]);

  // Live Session Timer update
  useEffect(() => {
    if (!isCharging) {
      setDurationSeconds(0);
      return;
    }
    
    // We assume the start time is derived from the latest log or `updated_at` of live_status if available
    // For visual purposes, we'll increment a local counter
    const int = setInterval(() => {
      setDurationSeconds(prev => prev + 1);
    }, 1000);
    
    return () => clearInterval(int);
  }, [isCharging]);

  const formatDuration = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const status = isCharging ? 'Charging' : 'Idle';
  // formula: energy = duration (in hours) * power (kW) -> roughly estimated for visual
  const currentEnergy = ((durationSeconds / 3600) * (power || 15)).toFixed(4);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">
            Welcome back, <span style={{ color: '#00FFAB', textShadow: '0 0 15px #00FFAB44' }}>{user?.name?.split(' ')[0] || liveStatus?.username || 'User'}</span>
          </h1>
          <p className="text-sm text-textSecondary mt-1">Vehicle: <span className="font-medium text-textPrimary">{user?.name || liveStatus?.username}</span> · {user?.plan || 'Pro'} Plan</p>
        </div>
        <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-xl border ${isCharging ? 'border-[#00FFAB33] bg-[#00FFAB0A]' : 'border-red-500/30 bg-red-500/10'}`}>
          <div className={`w-2 h-2 rounded-full ${isCharging ? 'bg-[#00FFAB] animate-pulse' : 'bg-red-500'}`} style={{ boxShadow: isCharging ? '0 0 10px #00FFAB' : '0 0 6px #EF4444' }} />
          <span className={`text-xs font-semibold ${isCharging ? 'text-[#00FFAB]' : 'text-red-500'}`}>
            {isCharging ? '⚡ CHARGING ACTIVE' : '⛔ CHARGING STOPPED'}
          </span>
        </div>
      </div>

      {/* Quick Stats (Personal) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Live Power" value={isCharging ? power.toFixed(1) : "0.0"} unit="kW" icon={Zap} color="#00FFAB" loading={loading} />
        <StatCard label="Session Timer" value={isCharging ? formatDuration(durationSeconds) : "--:--:--"} unit="" icon={Clock} color="#60A5FA" loading={loading} />
        <StatCard label="Energy This Week" value="48.5" unit="kWh" icon={TrendingUp} color="#FCD34D" loading={loading} />
        <StatCard label="Sessions This Month" value={chargingHistory?.length || "12"} unit="total" icon={History} color="#A78BFA" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Battery & Charging Status */}
        <Card className="p-6 flex flex-col items-center col-span-1 relative overflow-hidden" glow={isCharging}>
          {isCharging && <div className="absolute inset-0 bg-[#00FFAB05] animate-pulse pointer-events-none"></div>}
          <CardHeader title="Current Session" subtitle={isCharging ? "Charging in progress" : "Not charging"} icon={Battery} />
          <div className="flex-1 flex flex-col items-center justify-center pt-4 gap-6 w-full relative z-10">
            <BatteryGauge percent={batteryPercent} voltage={voltage} status={status} size={200} />
            <ChargingBar percent={batteryPercent} status={status} />
          </div>
          {isCharging && (
            <div className="grid grid-cols-2 gap-3 w-full mt-6 relative z-10">
              <div className="text-center p-3 rounded-xl bg-bg border border-border">
                <div className="text-xs text-textSecondary mb-1">Energy Added</div>
                <div className="text-base font-bold font-mono text-[#00FFAB] drop-shadow-[0_0_5px_#00FFAB66]">{currentEnergy} kWh</div>
              </div>
              <div className="text-center p-3 rounded-xl bg-bg border border-border">
                <div className="text-xs text-textSecondary mb-1">Duration</div>
                <div className="text-base font-bold font-mono text-textPrimary">{formatDuration(durationSeconds)}</div>
              </div>
            </div>
          )}
        </Card>

        {/* Live Power Feed */}
        <Card className="p-5 lg:col-span-2">
          <CardHeader title="Live Power Delivery" subtitle="Real-time monitoring via Supabase WebSocket" icon={Activity} />
          <div className="mt-4" style={{ height: 260 }}>
            {isCharging ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="pwrGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00FFAB" stopOpacity={0.6} />
                      <stop offset="95%" stopColor="#00FFAB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="voltGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#60A5FA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4A" opacity={0.5} vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#8A9AA5' }} stroke="#4A5A6A" />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#8A9AA5' }} stroke="#4A5A6A" />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#00FFAB', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Area type="monotone" dataKey="power" stroke="#00FFAB" fill="url(#pwrGrad)" strokeWidth={3} dot={false} name="power" animationDuration={300} />
                  <Area type="monotone" dataKey="voltage" stroke="#60A5FA" fill="url(#voltGrad)" strokeWidth={2} dot={false} name="voltage" animationDuration={300} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-textSecondary border border-dashed border-border rounded-xl bg-bg bg-opacity-50 transition-all duration-500">
                <Zap className="w-8 h-8 mb-2 opacity-20" />
                <p>Plug in your vehicle to see live power delivery.</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Recent Personal History */}
      <Card className="p-5">
        <CardHeader title="Recent Charging History" subtitle="Live updates from Supabase" icon={History} />
        <div className="mt-4 space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
          {chargingHistory && chargingHistory.length > 0 ? chargingHistory.map((h, i) => (
            <div key={h.id || i} className="flex items-center justify-between p-4 rounded-xl bg-bg border border-border hover:border-[#00FFAB33] transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#00FFAB15] border border-[#00FFAB33] flex items-center justify-center text-[#00FFAB]">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-medium text-textPrimary">
                    {h.start_time ? new Date((h.start_time.includes('Z') || h.start_time.includes('+')) ? h.start_time : h.start_time.replace(' ', 'T') + 'Z').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : 'Recent Session'}
                  </div>
                  <div className="text-xs text-textSecondary">Duration: {h.duration || '--'}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-[#00FFAB]">{h.units_used ? `${h.units_used} kWh` : '--'}</div>
                <div className="text-xs text-textSecondary">{h.cost ? `$${h.cost}` : '--'}</div>
              </div>
            </div>
          )) : (
            <div className="text-center p-6 text-textSecondary">
              <History className="w-8 h-8 mx-auto mb-2 opacity-20" />
              <p>No recent charging history found.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
