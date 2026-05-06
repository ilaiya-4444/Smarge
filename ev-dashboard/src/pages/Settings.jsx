import { useState } from 'react';
import { Settings, Bell, Wifi, Shield, Sun, Moon, Save } from 'lucide-react';
import Card, { CardHeader } from '../components/Card';
import { useApp } from '../context/AppContext';

export default function SettingsPage() {
  const { theme, toggleTheme, addToast } = useApp();
  const [voltage_threshold, setVT] = useState(420);
  const [poll_interval, setPI] = useState(3);
  const [notifications, setNotif] = useState({ charging: true, alerts: true, maintenance: false });

  const save = () => addToast('Settings saved successfully', 'success');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Settings</h1>
        <p className="text-sm text-textSecondary mt-1">System configuration & preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <CardHeader title="Appearance" icon={Sun} subtitle="UI preferences" />
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-bg border border-border">
              <div>
                <div className="text-sm font-medium text-textPrimary">Theme Mode</div>
                <div className="text-xs text-textSecondary">{theme === 'dark' ? 'Dark mode active' : 'Light mode active'}</div>
              </div>
              <button onClick={toggleTheme} className={`relative w-12 h-6 rounded-full transition-all ${theme === 'dark' ? 'bg-[#00FFAB]' : 'bg-border'}`}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-bg transition-all ${theme === 'dark' ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Notifications" icon={Bell} subtitle="Alert preferences" />
          <div className="mt-5 space-y-3">
            {[
              { key: 'charging', label: 'Charging Complete', desc: 'Notify when session ends' },
              { key: 'alerts', label: 'System Alerts', desc: 'Voltage anomalies & errors' },
              { key: 'maintenance', label: 'Maintenance', desc: 'Scheduled maintenance reminders' },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border">
                <div>
                  <div className="text-sm font-medium text-textPrimary">{label}</div>
                  <div className="text-xs text-textSecondary">{desc}</div>
                </div>
                <button onClick={() => setNotif(n => ({ ...n, [key]: !n[key] }))}
                  className={`relative w-10 h-5.5 rounded-full transition-all ${notifications[key] ? 'bg-[#00FFAB]' : 'bg-border'}`}
                  style={{ width: 40, height: 22 }}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all shadow ${notifications[key] ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Monitoring" icon={Wifi} subtitle="IoT & polling settings" />
          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs text-textSecondary uppercase tracking-widest mb-2 block">Voltage Alert Threshold (V)</label>
              <div className="flex items-center gap-3">
                <input type="range" min={380} max={450} value={voltage_threshold} onChange={e => setVT(+e.target.value)}
                  className="flex-1 accent-[#00FFAB]" />
                <span className="font-mono text-sm text-[#00FFAB] w-16 text-right">{voltage_threshold} V</span>
              </div>
            </div>
            <div>
              <label className="text-xs text-textSecondary uppercase tracking-widest mb-2 block">Poll Interval (seconds)</label>
              <div className="flex items-center gap-3">
                <input type="range" min={1} max={30} value={poll_interval} onChange={e => setPI(+e.target.value)}
                  className="flex-1 accent-[#00FFAB]" />
                <span className="font-mono text-sm text-[#00FFAB] w-16 text-right">{poll_interval}s</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <CardHeader title="Security" icon={Shield} subtitle="Access & authentication" />
          <div className="mt-5 space-y-3">
            {[
              { label: 'Two-factor Auth', enabled: true },
              { label: 'Session Logging', enabled: true },
              { label: 'Auto-logout (30 min)', enabled: false },
            ].map(({ label, enabled }) => (
              <div key={label} className="flex items-center justify-between p-3 rounded-xl bg-bg border border-border">
                <span className="text-sm text-textPrimary">{label}</span>
                <span className={`text-xs font-semibold px-2 py-1 rounded-lg border ${enabled ? 'text-[#00FFAB] bg-[#00FFAB15] border-[#00FFAB33]' : 'text-textSecondary bg-border border-[#3A4A5A]'}`}>
                  {enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="flex justify-end">
        <button onClick={save} className="flex items-center gap-2 px-6 py-3 rounded-xl text-bg font-semibold transition-all hover:scale-105"
          style={{ background: 'linear-gradient(135deg, #00FFAB, #00CC88)', boxShadow: '0 0 20px #00FFAB44' }}>
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </div>
    </div>
  );
}
