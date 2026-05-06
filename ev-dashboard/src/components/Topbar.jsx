import { Menu, Sun, Moon, Bell, Wifi, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useClock } from '../hooks/useCharging';
import { useState, useEffect } from 'react';

export default function Topbar({ onMenuClick }) {
  const { theme, toggleTheme, addToast } = useApp();
  const time = useClock();
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const ping = setInterval(() => {
      // Simulate occasional connection drops
      setOnline(Math.random() > 0.05);
    }, 10000);
    return () => clearInterval(ping);
  }, []);

  return (
    <header className="h-16 border-b border-border flex items-center justify-between px-4 lg:px-6 glass sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg text-textSecondary hover:text-white hover:bg-surface transition-all"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="hidden sm:flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${online ? 'bg-[#00FFAB] animate-blink' : 'bg-red-400'}`} 
               style={online ? { boxShadow: '0 0 6px #00FFAB' } : {}} />
          <span className="text-xs font-mono text-textSecondary">
            {online ? 'SYSTEM ONLINE' : 'RECONNECTING...'}
          </span>
          {online ? <Wifi className="w-3.5 h-3.5 text-[#00FFAB]" /> : <WifiOff className="w-3.5 h-3.5 text-red-400" />}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live clock */}
        <div className="hidden md:flex flex-col items-end">
          <span className="font-mono text-sm font-medium text-textPrimary">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <span className="text-xs text-textSecondary">
            {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-textSecondary hover:text-[#00FFAB] hover:bg-surface transition-all border border-transparent hover:border-border"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Alerts bell */}
        <button
          onClick={() => addToast('Voltage anomaly detected at Station 2!', 'warning')}
          className="relative p-2 rounded-xl text-textSecondary hover:text-textPrimary hover:bg-surface transition-all border border-transparent hover:border-border"
        >
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#00FFAB]" 
                style={{ boxShadow: '0 0 6px #00FFAB' }} />
        </button>
      </div>
    </header>
  );
}
