import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, TrendingUp, Download, Database } from 'lucide-react';
import Card, { CardHeader } from '../components/Card';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

const planDist = [
  { name: 'Premium', value: 42, color: '#00FFAB' },
  { name: 'Standard', value: 35, color: '#60A5FA' },
  { name: 'Basic', value: 23, color: '#A78BFA' },
];

export default function Analytics() {
  const { chargingHistory } = useSupabaseRealtime();
  const [period, setPeriod] = useState('week');

  // Compute daily aggregations from charging_history
  const daily = useMemo(() => {
    if (!chargingHistory || chargingHistory.length === 0) return [];
    const dayMap = {};
    chargingHistory.forEach(s => {
      if (!s.start_time) return;
      const normalized = (s.start_time.includes('Z') || s.start_time.includes('+')) ? s.start_time : s.start_time.replace(' ', 'T') + 'Z';
      const d = new Date(normalized);
      const key = d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short' });
      if (!dayMap[key]) dayMap[key] = { day: key, sessions: 0, energy: 0 };
      dayMap[key].sessions += 1;
      dayMap[key].energy += parseFloat(s.units_used || 0);
    });
    return Object.values(dayMap).map(d => ({ ...d, energy: parseFloat(d.energy.toFixed(1)) }));
  }, [chargingHistory]);

  // Compute hourly pattern from charging_history
  const hourly = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      sessions: 0,
      energy: 0,
    }));
    if (!chargingHistory) return hours;
    chargingHistory.forEach(s => {
      if (!s.start_time) return;
      const normalized = (s.start_time.includes('Z') || s.start_time.includes('+')) ? s.start_time : s.start_time.replace(' ', 'T') + 'Z';
      const d = new Date(normalized);
      // Use Intl.DateTimeFormat to get hour in Asia/Kolkata
      const h = parseInt(new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }).format(d));
      if (hours[h]) {
        hours[h].sessions += 1;
        hours[h].energy += parseFloat(s.units_used || 0);
      }
    });
    return hours.map(h => ({ ...h, energy: parseFloat(h.energy.toFixed(1)) }));
  }, [chargingHistory]);

  // KPI computations
  const kpis = useMemo(() => {
    if (!chargingHistory || chargingHistory.length === 0) {
      return { totalSessions: 0, totalEnergy: '0', avgDuration: '0 min', uptime: '99.9%' };
    }
    const totalSessions = chargingHistory.length;
    const totalEnergy = chargingHistory.reduce((acc, s) => acc + parseFloat(s.units_used || 0), 0).toFixed(1);
    const totalDuration = chargingHistory.reduce((acc, s) => acc + parseFloat(s.duration || 0), 0);
    const avgDuration = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;
    return { totalSessions, totalEnergy: `${totalEnergy} kWh`, avgDuration: `${avgDuration} min`, uptime: '99.9%' };
  }, [chargingHistory]);

  const exportCSV = () => {
    if (!chargingHistory || chargingHistory.length === 0) return;
    const header = 'ID,Username,RFID,Start,End,Duration(min),Energy(kWh),Cost($)';
    const rows = chargingHistory.map(s =>
      `${s.id || ''},${s.username || ''},${s.rfid || ''},${s.start_time || ''},${s.end_time || ''},${s.duration || ''},${s.units_used || ''},${s.cost || ''}`
    ).join('\n');
    const blob = new Blob([`${header}\n${rows}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'ev_analytics.csv'; a.click();
  };

  const TooltipStyle = { background: '#243040', border: '1px solid #2A3A4A', borderRadius: 12, fontSize: 12 };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Analytics</h1>
          <p className="text-sm text-textSecondary mt-1">
            <Database className="inline w-3.5 h-3.5 mr-1 -mt-0.5" />
            Live data from Supabase · {chargingHistory?.length || 0} sessions loaded
          </p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FFAB] text-bg text-sm font-semibold hover:bg-[#00CC88] transition-all" style={{ boxShadow: '0 0 15px #00FFAB44' }}>
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Period selector */}
      <div className="flex gap-2 p-1 bg-surface rounded-xl border border-border w-fit">
        {['week', 'month', 'year'].map(p => (
          <button key={p} onClick={() => setPeriod(p)} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${period === p ? 'bg-[#00FFAB] text-bg' : 'text-textSecondary hover:text-white'}`}>
            {p}
          </button>
        ))}
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Sessions', value: String(kpis.totalSessions), change: 'from Supabase' },
          { label: 'Energy Delivered', value: kpis.totalEnergy, change: 'from Supabase' },
          { label: 'Avg Session Time', value: kpis.avgDuration, change: 'from Supabase' },
          { label: 'Uptime', value: kpis.uptime, change: 'system' },
        ].map(({ label, value, change }) => (
          <div key={label} className="rounded-2xl border border-border bg-surface p-4">
            <div className="text-xs text-textSecondary uppercase tracking-widest mb-2">{label}</div>
            <div className="font-display font-bold text-xl text-textPrimary">{value}</div>
            <div className="text-xs mt-1 font-medium text-[#60A5FA]">{change}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <CardHeader title="Daily Sessions & Energy" subtitle="Aggregated from charging_history" icon={BarChart3} />
          <div className="mt-4" style={{ height: 240 }}>
            {daily.length > 0 ? (
              <ResponsiveContainer>
                <BarChart data={daily} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4A" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8BA3B8' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#8BA3B8' }} />
                  <Tooltip contentStyle={TooltipStyle} labelStyle={{ color: '#8BA3B8' }} />
                  <Bar dataKey="sessions" fill="#00FFAB" radius={[4,4,0,0]} opacity={0.9} name="Sessions" />
                  <Bar dataKey="energy" fill="#60A5FA" radius={[4,4,0,0]} opacity={0.7} name="Energy (kWh)" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-textSecondary">
                <BarChart3 className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm">No charging history data yet.</p>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Hourly Usage Pattern" subtitle="Sessions per hour of day" icon={TrendingUp} />
          <div className="mt-4" style={{ height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={hourly.filter((_, i) => i % 3 === 0)} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A3A4A" />
                <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#8BA3B8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#8BA3B8' }} />
                <Tooltip contentStyle={TooltipStyle} />
                <Line type="monotone" dataKey="sessions" stroke="#00FFAB" strokeWidth={2} dot={{ fill: '#00FFAB', r: 3 }} name="Sessions" />
                <Line type="monotone" dataKey="energy" stroke="#A78BFA" strokeWidth={2} dot={false} name="Energy" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-5">
          <CardHeader title="Plan Distribution" subtitle="Active subscriptions" />
          <div className="mt-4 flex flex-col items-center" style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie data={planDist} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {planDist.map((entry, i) => (
                    <Cell key={i} fill={entry.color} style={{ filter: `drop-shadow(0 0 6px ${entry.color}66)` }} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4">
              {planDist.map(p => (
                <div key={p.name} className="flex items-center gap-1.5 text-xs text-textSecondary">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} />
                  {p.name} ({p.value}%)
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <CardHeader title="Recent Sessions Timeline" subtitle="Latest charging sessions from Supabase" icon={TrendingUp} />
          <div className="mt-4 space-y-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
            {chargingHistory && chargingHistory.length > 0 ? chargingHistory.slice(0, 10).map((s, i) => (
              <div key={s.id || i} className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border hover:border-[#00FFAB33] transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#00FFAB15] border border-[#00FFAB33] flex items-center justify-center text-[#00FFAB] text-xs font-mono font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-textPrimary">{s.username || 'Unknown'}</div>
                    <div className="text-[10px] text-textSecondary">{s.start_time ? new Date((s.start_time.includes('Z') || s.start_time.includes('+')) ? s.start_time : s.start_time.replace(' ', 'T') + 'Z').toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : '--'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#00FFAB]">{s.units_used ? `${s.units_used} kWh` : '--'}</div>
                  <div className="text-[10px] text-textSecondary">{s.duration ? `${s.duration} min` : '--'}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-textSecondary text-sm">No sessions recorded yet</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
