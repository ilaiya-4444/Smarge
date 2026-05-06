import { useState, useEffect } from 'react';
import { ShieldCheck, Users, Plus, Trash2, CheckCircle, Cpu, TrendingUp } from 'lucide-react';
import Card, { CardHeader } from '../components/Card';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import { supabase } from '../services/supabaseClient';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [newUid, setNewUid] = useState('');
  const [newName, setNewName] = useState('');
  const [newPlan, setNewPlan] = useState('Standard');
  const [adding, setAdding] = useState(false);
  
  // Supabase Realtime Hook
  const { liveStatus, logs } = useSupabaseRealtime();

  const isCharging = liveStatus?.charging === true || liveStatus?.charging == 1;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data);
  };

  const addUser = async () => {
    if (!newUid || !newName) return;
    const { data, error } = await supabase.from('users').insert([{
      rfid: newUid.toUpperCase(),
      username: newName,
      plan: newPlan,
      role: 'user'
    }]).select();

    if (data && !error) {
      setUsers(prev => [data[0], ...prev]);
    }
    setNewUid(''); setNewName(''); setAdding(false);
  };

  const removeUser = async (rfid) => {
    const { error } = await supabase.from('users').delete().eq('rfid', rfid);
    if (!error) {
      setUsers(prev => prev.filter(u => u.rfid !== rfid));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Admin Dashboard</h1>
        <p className="text-sm text-textSecondary mt-1">System management, analytics & real-time logs via Supabase</p>
      </div>

      {/* System status */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Sessions', value: isCharging ? '1' : '0', color: '#00FFAB', icon: CheckCircle },
          { label: 'Total Users', value: users.length.toString(), color: '#60A5FA', icon: Users },
          { label: 'Total Energy (MWh)', value: '1.42', color: '#FCD34D', icon: TrendingUp },
          { label: 'System Uptime', value: '99.9%', color: '#A78BFA', icon: ShieldCheck },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-surface p-4 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Icon className="w-24 h-24" style={{ color }} />
            </div>
            <div className="flex items-center justify-between mb-3 relative z-10">
              <span className="text-xs text-textSecondary uppercase tracking-widest">{label}</span>
              <Icon className="w-4 h-4" style={{ color }} />
            </div>
            <div className="font-display font-bold text-2xl relative z-10" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active sessions */}
        <Card className="p-5 lg:col-span-2">
          <CardHeader title="Active Charging Sessions" subtitle="Live monitor" icon={CheckCircle} />
          <div className="mt-4 space-y-3">
            {isCharging ? (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[#00FFAB0A] border border-[#00FFAB22]">
                <div className="w-2.5 h-2.5 rounded-full bg-[#00FFAB] animate-pulse flex-shrink-0" style={{ boxShadow: '0 0 8px #00FFAB' }} />
                <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
                  <div><div className="text-xs text-textSecondary">Charger ID</div><div className="font-mono text-xs text-[#00FFAB]">{liveStatus?.charger_id || 'CHARGER-1'}</div></div>
                  <div><div className="text-xs text-textSecondary">User Name</div><div className="text-textPrimary font-medium text-xs">{liveStatus?.username || 'Unknown'}</div></div>
                  <div><div className="text-xs text-textSecondary">RFID</div><div className="font-mono text-xs text-textPrimary">{liveStatus?.rfid || 'N/A'}</div></div>
                  <div><div className="text-xs text-textSecondary">Last Update</div><div className="font-mono text-xs text-[#60A5FA]">{liveStatus?.updated_at ? new Date(liveStatus.updated_at).toLocaleTimeString() : 'Live'}</div></div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-textSecondary">No active sessions at the moment</div>
            )}
          </div>
        </Card>

        {/* Live IoT Feed */}
        <Card className="p-5 flex flex-col max-h-[300px]">
          <CardHeader title="Live IoT Feed" subtitle="Real-time device logs" icon={Cpu} />
          <div className="mt-4 space-y-3 overflow-y-auto flex-1 pr-2 custom-scrollbar">
            {!logs || logs.length === 0 ? (
              <div className="text-center py-8 text-textSecondary text-sm">Waiting for live IoT data...</div>
            ) : (
              logs.map((log, i) => {
                const isSuccess = log.status?.toLowerCase() === 'success' || log.action?.toLowerCase().includes('started');
                return (
                <div key={log.id || i} className="flex items-start gap-3 p-3 rounded-xl border bg-surface border-border hover:border-[#60A5FA44] transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${isSuccess ? 'bg-[#00FFAB]' : 'bg-[#F87171]'}`} style={{ boxShadow: `0 0 6px ${isSuccess ? '#00FFAB' : '#F87171'}` }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-textPrimary leading-snug">
                      <span className="font-semibold text-white">{log.username || 'User'}</span> ({log.rfid}) 
                      <span className="mx-1 text-[#60A5FA]">{log.action}</span>
                    </p>
                    <div className="flex justify-between items-center mt-1">
                      <span className={`text-xs font-semibold ${isSuccess ? 'text-[#00FFAB]' : 'text-[#F87171]'}`}>{log.status}</span>
                      <span className="text-xs text-textSecondary font-mono">{log.created_at ? new Date((log.created_at.includes('Z') || log.created_at.includes('+')) ? log.created_at : log.created_at.replace(' ', 'T') + 'Z').toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }) : ''}</span>
                    </div>
                  </div>
                </div>
              )})
            )}
          </div>
        </Card>
      </div>

      {/* User management */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <CardHeader title="RFID User Management" subtitle={`${users.length} registered users`} icon={Users} />
          <button onClick={() => setAdding(!adding)} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F59E0B] text-bg text-xs font-semibold hover:bg-[#D97706] transition-all" style={{ boxShadow: '0 0 10px #F59E0B44' }}>
            <Plus className="w-3.5 h-3.5" /> Add User
          </button>
        </div>

        {adding && (
          <div className="mb-4 p-4 rounded-xl border border-[#F59E0B33] bg-[#F59E0B0A]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <input value={newUid} onChange={e => setNewUid(e.target.value.toUpperCase())} placeholder="RFID UID (8 chars)"
                className="px-3 py-2.5 rounded-lg bg-bg border border-border text-textPrimary text-sm font-mono focus:outline-none focus:border-[#F59E0B66]" />
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Vehicle / User Name"
                className="px-3 py-2.5 rounded-lg bg-bg border border-border text-textPrimary text-sm focus:outline-none focus:border-[#F59E0B66]" />
              <select value={newPlan} onChange={e => setNewPlan(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-bg border border-border text-textPrimary text-sm focus:outline-none focus:border-[#F59E0B66]">
                <option>Premium</option><option>Standard</option><option>Basic</option><option>Admin</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button onClick={addUser} className="px-4 py-2 rounded-lg bg-[#F59E0B] text-bg text-xs font-semibold hover:bg-[#D97706] transition-all">Add User</button>
              <button onClick={() => setAdding(false)} className="px-4 py-2 rounded-lg border border-border text-textSecondary text-xs hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['RFID UID', 'Vehicle / Name', 'Plan', 'Role', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-textSecondary uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.rfid || u.id} className="border-b border-border table-row-hover group">
                  <td className={`px-4 py-3 font-mono text-xs ${u.role === 'admin' ? 'text-[#F59E0B]' : 'text-[#00FFAB]'}`}>{u.rfid}</td>
                  <td className="px-4 py-3 text-textPrimary font-medium text-sm">
                    {u.username}
                    {u.email && <div className="text-xs font-normal text-textSecondary">{u.email}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-lg text-xs font-semibold border ${
                      u.plan === 'Premium' ? 'bg-[#00FFAB15] text-[#00FFAB] border-[#00FFAB33]'
                      : u.plan === 'Admin' ? 'bg-[#F59E0B15] text-[#F59E0B] border-[#F59E0B33]'
                      : u.plan === 'Standard' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                      : 'bg-border text-textSecondary border-[#3A4A5A]'
                    }`}>{u.plan}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`flex items-center gap-1.5 text-xs ${u.role === 'admin' ? 'text-[#F59E0B]' : 'text-[#00FFAB]'}`}>
                      <CheckCircle className="w-3.5 h-3.5" /> {u.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.role !== 'admin' && (
                      <button onClick={() => removeUser(u.rfid)} className="p-1.5 rounded-lg text-textSecondary opacity-0 group-hover:opacity-100 hover:text-red-400 hover:bg-red-500/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
