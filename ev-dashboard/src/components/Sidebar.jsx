import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Zap, LayoutDashboard, BarChart3, History, 
  ShieldCheck, Bell, LogOut, ChevronRight, 
  Settings, X
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const getNavLinks = (role) => {
  if (role === 'admin') {
    return [
      { to: '/admin', icon: LayoutDashboard, label: 'Admin Dashboard' },
      { to: '/alerts', icon: Bell, label: 'System Alerts' },
    ];
  }
  return [
    { to: '/dashboard', icon: LayoutDashboard, label: 'My Dashboard' },
    { to: '/charging', icon: Zap, label: 'Live Charging' },
    { to: '/history', icon: History, label: 'My History' },
  ];
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const nav = getNavLinks(user?.role);

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose} />
      )}
      
      <aside className={`
        fixed top-0 left-0 h-screen w-64 z-40 flex flex-col
        bg-bg border-r border-border
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg" 
                 style={{ backgroundColor: user?.role === 'admin' ? '#F59E0B' : '#00FFAB', boxShadow: `0 0 15px ${user?.role === 'admin' ? '#F59E0B' : '#00FFAB'}66` }}>
              <Zap className="w-5 h-5 text-bg" fill="currentColor" />
            </div>
            <div>
              <div className="font-display font-bold text-lg text-textPrimary tracking-wide">SMARGE</div>
              <div className="text-xs text-textSecondary font-mono">IoT v3.2.1</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-textSecondary hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User card */}
        {user && (
          <div className={`mx-4 mt-4 p-3 rounded-xl border ${user.role === 'admin' ? 'border-[#F59E0B22] bg-[#F59E0B0A]' : 'border-[#00FFAB22] bg-[#00FFAB0A]'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-bg font-bold text-sm ${user.role === 'admin' ? 'bg-gradient-to-br from-[#FCD34D] to-[#F59E0B]' : 'bg-gradient-to-br from-[#00CC88] to-[#00FFAB]'}`}>
                {user.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-textPrimary truncate">{user.name}</div>
                <div className={`text-xs font-mono ${user.role === 'admin' ? 'text-[#F59E0B]' : 'text-[#00FFAB]'}`}>{user.role === 'admin' ? 'ADMINISTRATOR' : user.uid}</div>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                user.role === 'admin' ? 'bg-[#F59E0B22] text-[#F59E0B]' 
                : 'bg-[#00FFAB22] text-[#00FFAB]'
              }`}>
                {user.role === 'admin' ? 'ADMIN' : 'USER'}
              </span>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <div className="text-xs font-semibold text-textSecondary uppercase tracking-widest px-3 mb-3">Navigation</div>
          {nav.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `
                group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive 
                  ? (user?.role === 'admin' ? 'bg-[#F59E0B15] text-[#F59E0B] border border-[#F59E0B33]' : 'bg-[#00FFAB15] text-[#00FFAB] border border-[#00FFAB33]')
                  : 'text-textSecondary hover:text-textPrimary hover:bg-surface'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4.5 h-4.5 flex-shrink-0 ${isActive ? (user?.role === 'admin' ? 'text-[#F59E0B]' : 'text-[#00FFAB]') : 'text-textSecondary group-hover:text-textPrimary'}`} />
                  <span className="flex-1">{label}</span>
                  {isActive && <ChevronRight className={`w-3.5 h-3.5 ${user?.role === 'admin' ? 'text-[#F59E0B]' : 'text-[#00FFAB]'}`} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-border space-y-1">
          <NavLink to="/settings" onClick={onClose} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-textSecondary hover:text-textPrimary hover:bg-surface transition-all">
            <Settings className="w-4.5 h-4.5" />
            Settings
          </NavLink>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-textSecondary hover:text-red-400 hover:bg-red-500/10 transition-all">
            <LogOut className="w-4.5 h-4.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
