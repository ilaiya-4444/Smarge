import { useState } from 'react';
import { Bell, AlertTriangle, Info, CheckCircle, XCircle, Trash2, Check } from 'lucide-react';
import Card, { CardHeader } from '../components/Card';

const initialAlerts = [
  { id: 1, type: 'warning', title: 'Voltage Spike Detected', message: 'Station 2 recorded voltage spike of 428V — above threshold', time: '2 min ago', read: false },
  { id: 2, type: 'error', title: 'Unauthorized Access Attempt', message: 'Unknown RFID UID: FF00AA11 tried to authenticate at Station 1', time: '18 min ago', read: false },
  { id: 3, type: 'success', title: 'Charging Complete', message: 'Tesla Model S (A1B2C3D4) completed charging. 42.3 kWh delivered.', time: '1 hr ago', read: false },
  { id: 4, type: 'info', title: 'Scheduled Maintenance', message: 'System maintenance scheduled for tonight 2:00–4:00 AM', time: '3 hr ago', read: true },
  { id: 5, type: 'warning', title: 'Battery Health Alert', message: 'Station 3 battery backup capacity degraded to 78%', time: '5 hr ago', read: true },
  { id: 6, type: 'success', title: 'Firmware Updated', message: 'All stations updated to firmware v3.2.1 successfully', time: '8 hr ago', read: true },
  { id: 7, type: 'error', title: 'Connection Timeout', message: 'Station 4 IoT module lost connection for 3 minutes', time: '12 hr ago', read: true },
  { id: 8, type: 'info', title: 'New User Registered', message: 'RFID UID M3N4O5P6 (Chevy Bolt) added to authorized list', time: '1 day ago', read: true },
];

const configs = {
  warning: { icon: AlertTriangle, color: '#FCD34D', bg: 'bg-yellow-500/8', border: 'border-yellow-500/20' },
  error: { icon: XCircle, color: '#F87171', bg: 'bg-red-500/8', border: 'border-red-500/20' },
  success: { icon: CheckCircle, color: '#00FFAB', bg: 'bg-[#00FFAB08]', border: 'border-[#00FFAB22]' },
  info: { icon: Info, color: '#60A5FA', bg: 'bg-blue-500/8', border: 'border-blue-500/20' },
};

export default function Alerts() {
  const [alerts, setAlerts] = useState(initialAlerts);
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? alerts : filter === 'Unread' ? alerts.filter(a => !a.read) : alerts.filter(a => a.type === filter.toLowerCase());
  const unreadCount = alerts.filter(a => !a.read).length;

  const markRead = (id) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  const dismiss = (id) => setAlerts(prev => prev.filter(a => a.id !== id));
  const markAllRead = () => setAlerts(prev => prev.map(a => ({ ...a, read: true })));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Alerts</h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#00FFAB] text-bg">{unreadCount}</span>
            )}
          </div>
          <p className="text-sm text-textSecondary mt-1">System notifications & monitoring alerts</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border text-sm text-textSecondary hover:text-white hover:border-[#00FFAB33] transition-all">
            <Check className="w-4 h-4" /> Mark all read
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Unread', 'Warning', 'Error', 'Success', 'Info'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all border ${filter === f ? 'bg-[#00FFAB] text-bg border-[#00FFAB]' : 'text-textSecondary border-border hover:text-white hover:border-[#3A4A5A]'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Alert list */}
      <Card className="divide-y divide-[#2A3A4A] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-textSecondary">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No alerts matching this filter</p>
          </div>
        ) : filtered.map(alert => {
          const cfg = configs[alert.type];
          const Icon = cfg.icon;
          return (
            <div key={alert.id} className={`flex items-start gap-4 p-4 transition-all ${!alert.read ? 'bg-surface' : 'opacity-70'}`}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}33` }}>
                <Icon className="w-4.5 h-4.5" style={{ color: cfg.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-textPrimary">{alert.title}</span>
                  {!alert.read && <span className="w-2 h-2 rounded-full bg-[#00FFAB] flex-shrink-0" style={{ boxShadow: '0 0 6px #00FFAB' }} />}
                </div>
                <p className="text-xs text-textSecondary leading-relaxed">{alert.message}</p>
                <p className="text-xs text-[#4A5A6A] mt-1">{alert.time}</p>
              </div>
              <div className="flex gap-1 flex-shrink-0">
                {!alert.read && (
                  <button onClick={() => markRead(alert.id)} className="p-1.5 rounded-lg text-textSecondary hover:text-[#00FFAB] hover:bg-[#00FFAB10] transition-all" title="Mark as read">
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
                <button onClick={() => dismiss(alert.id)} className="p-1.5 rounded-lg text-textSecondary hover:text-red-400 hover:bg-red-500/10 transition-all" title="Dismiss">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
