import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, CreditCard, ArrowRight, Shield, Lock, CheckCircle, XCircle, Mail, Eye, EyeOff, User } from 'lucide-react';
import { authService, logService } from '../services/api';
import { useApp } from '../context/AppContext';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import { motion, AnimatePresence } from 'framer-motion';

export default function Login() {
  const [activeTab, setActiveTab] = useState('user'); // 'user' | 'admin'
  
  // User Tab State
  const [uid, setUid] = useState('');
  
  // Admin Tab State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [status, setStatus] = useState('idle'); // idle | scanning | authorized | unauthorized | loading
  const [error, setError] = useState('');
  const { login, addToast } = useApp();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const emailRef = useRef(null);
  
  // Live IoT Polling State
  const { logs } = useSupabaseRealtime();
  const [lastLogCount, setLastLogCount] = useState(null);

  useEffect(() => { 
    if (activeTab === 'user') {
      inputRef.current?.focus(); 
    } else {
      emailRef.current?.focus();
    }
    // Reset status when switching tabs
    setStatus('idle');
    setError('');
  }, [activeTab]);

  // Realtime scanner auto-login from Supabase logs
  useEffect(() => {
    if (activeTab !== 'user' || !logs) return;

    if (lastLogCount === null) {
      setLastLogCount(logs.length);
    } else if (logs.length > lastLogCount) {
      // New scan detected!
      const newLog = logs[0]; // logs are sorted newest first by the hook
      setUid(newLog.rfid || newLog.username);
      setLastLogCount(logs.length);
      
      // Auto submit the form to authenticate the scanned RFID
      if (status === 'idle' || status === 'unauthorized') {
        addToast('RFID Scan Detected!', 'info');
        setTimeout(() => inputRef.current?.closest('form')?.requestSubmit(), 300);
      }
    }
  }, [activeTab, logs, lastLogCount, status, addToast]);

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    if (!uid.trim()) return;
    setStatus('scanning');
    setError('');
    try {
      const data = await authService.login(uid.trim());
      handleSuccess(data);
    } catch (err) {
      handleError('Access Denied: Username/UID not recognized');
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setStatus('loading');
    setError('');
    try {
      const data = await authService.adminLogin(email.trim(), password);
      handleSuccess(data);
    } catch (err) {
      handleError('Access Denied: Invalid credentials');
    }
  };

  const handleSuccess = (data) => {
    setStatus('authorized');
    login(data.user, data.token);
    addToast(`Welcome, ${data.user.name}!`, 'success');
    setTimeout(() => {
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }, 1200);
  };

  const handleError = (msg) => {
    setStatus('unauthorized');
    setError(msg);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const quickLogin = (uid) => {
    setUid(uid);
    setTimeout(() => inputRef.current?.closest('form')?.requestSubmit(), 100);
  };
  
  const quickAdminLogin = () => {
    setEmail('ADMIN');
    setPassword('admin@123');
  };

  const themeColor = activeTab === 'admin' ? '#F59E0B' : '#00FFAB'; // Gold for admin, Green for user

  return (
    <div className="min-h-screen bg-bg grid-bg flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500">
      {/* Ambient glows */}
      <motion.div 
        animate={{ backgroundColor: themeColor }}
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 pointer-events-none transition-colors duration-500"
        style={{ filter: 'blur(100px)' }} 
      />
      <motion.div 
        animate={{ backgroundColor: themeColor }}
        className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-5 pointer-events-none transition-colors duration-500"
        style={{ filter: 'blur(100px)' }} 
      />
      
      {/* Logo top */}
      <div className="absolute top-6 left-6 flex items-center gap-2.5">
        <motion.div 
          animate={{ backgroundColor: themeColor, boxShadow: `0 0 15px ${themeColor}66` }}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-500"
        >
          <Zap className="w-4.5 h-4.5 text-bg" fill="currentColor" />
        </motion.div>
        <span className="font-display font-bold text-lg text-textPrimary tracking-wider">SMARGE</span>
      </div>

      <div className="w-full max-w-md z-10">
        
        {/* Toggle Tabs */}
        <div className="flex bg-surface p-1 rounded-xl mb-6 shadow-inner border border-border relative">
          <button
            onClick={() => setActiveTab('user')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors z-10 ${activeTab === 'user' ? 'text-bg' : 'text-textSecondary hover:text-textPrimary'}`}
          >
            <User className="w-4 h-4" /> User
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors z-10 ${activeTab === 'admin' ? 'text-bg' : 'text-textSecondary hover:text-textPrimary'}`}
          >
            <Shield className="w-4 h-4" /> Admin
          </button>
          
          {/* Animated Background Indicator */}
          <motion.div
            layoutId="activeTabIndicator"
            className="absolute top-1 bottom-1 w-[calc(50%-0.25rem)] rounded-lg"
            initial={false}
            animate={{ 
              left: activeTab === 'user' ? '0.25rem' : 'calc(50% + 0rem)',
              backgroundColor: activeTab === 'user' ? '#00FFAB' : '#F59E0B',
              boxShadow: `0 0 15px ${activeTab === 'user' ? '#00FFAB' : '#F59E0B'}44`
            }}
            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
          />
        </div>

        {/* Auth card */}
        <div className="glass-strong rounded-2xl p-8 relative overflow-hidden">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: activeTab === 'user' ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === 'user' ? 20 : -20 }}
              transition={{ duration: 0.3 }}
            >
              
              {activeTab === 'user' ? (
                /* USER LOGIN / REGISTER */
                <>
                  <div className="text-center mb-8">
                    <h1 className="font-display font-bold text-2xl text-textPrimary tracking-wide mb-2">
                      {uid.startsWith('REG:') ? 'Register User' : 'User Login'}
                    </h1>
                    <p className="text-sm text-textSecondary">
                      {uid.startsWith('REG:') ? 'Create a new account' : 'Enter your Username or scan your RFID'}
                    </p>
                  </div>

                  {uid.startsWith('REG:') ? (
                    /* REGISTER FORM */
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const [_, username, rfid] = uid.split(':');
                      if (!username) return;
                      setStatus('loading');
                      try {
                        const data = await authService.register(username.trim(), rfid?.trim());
                        handleSuccess(data);
                      } catch (err) {
                        handleError(err.message || 'Registration failed');
                      }
                    }} className="space-y-5">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-textSecondary uppercase tracking-widest">New Username</label>
                        <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-textSecondary group-focus-within:text-[#00FFAB] transition-colors" />
                          <input
                            type="text"
                            value={uid.split(':')[1] || ''}
                            onChange={e => setUid(`REG:${e.target.value.toUpperCase()}:${uid.split(':')[2] || ''}`)}
                            placeholder="e.g. DHARSHAN"
                            required
                            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-bg border border-border text-textPrimary font-mono text-sm tracking-widest placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#00FFAB66] focus:shadow-[0_0_10px_#00FFAB22] transition-all"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-textSecondary uppercase tracking-widest">RFID UID (Optional)</label>
                        <div className="relative group">
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-textSecondary group-focus-within:text-[#00FFAB] transition-colors" />
                          <input
                            type="text"
                            value={uid.split(':')[2] || ''}
                            onChange={e => setUid(`REG:${uid.split(':')[1] || ''}:${e.target.value.toUpperCase()}`)}
                            placeholder="e.g. A1B2C3D4"
                            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-bg border border-border text-textPrimary font-mono text-sm tracking-widest placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#00FFAB66] focus:shadow-[0_0_10px_#00FFAB22] transition-all"
                          />
                        </div>
                      </div>

                      {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                          <XCircle className="w-4 h-4 flex-shrink-0" />
                          {error}
                        </motion.div>
                      )}

                      <button
                        type="submit"
                        disabled={status === 'loading' || status === 'authorized'}
                        className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{ background: 'linear-gradient(135deg, #00FFAB, #00CC88)', color: '#19222D' }}
                      >
                        {status === 'loading' ? 'Registering...' : 'Register Account'}
                      </button>
                      
                      <p className="text-xs text-center text-textSecondary mt-4">
                        Already have an account? <button type="button" onClick={() => setUid('')} className="text-[#00FFAB] hover:underline">Log In</button>
                      </p>
                    </form>
                  ) : (
                    /* LOGIN FORM */
                    <form onSubmit={handleUserSubmit} className="space-y-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-textSecondary uppercase tracking-widest">Username or RFID UID</label>
                          <span className="text-[10px] text-[#00FFAB] animate-pulse flex items-center gap-1">
                            <Zap className="w-3 h-3" /> Scanner Active
                          </span>
                        </div>
                        <div className="relative group">
                          <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-textSecondary group-focus-within:text-[#00FFAB] transition-colors" />
                          <input
                            ref={inputRef}
                            type="text"
                            value={uid}
                            onChange={e => setUid(e.target.value.toUpperCase())}
                            placeholder="e.g. USERNAME or A1B2C3D4"
                            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-bg border border-border text-textPrimary font-mono text-sm tracking-widest placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#00FFAB66] focus:shadow-[0_0_10px_#00FFAB22] transition-all"
                          />
                          <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-border" />
                        </div>
                      </div>

                      {error && (
                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                          <XCircle className="w-4 h-4 flex-shrink-0" />
                          {error}
                        </motion.div>
                      )}

                      <button
                        type="submit"
                        disabled={status === 'scanning' || status === 'authorized' || !uid.trim()}
                        className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{
                          background: status === 'authorized' ? '#4ADE80' : status === 'unauthorized' ? '#F87171' : 'linear-gradient(135deg, #00FFAB, #00CC88)',
                          color: '#19222D',
                          boxShadow: status === 'scanning' || status === 'idle' ? '0 0 20px #00FFAB44' : undefined,
                        }}
                      >
                        {status === 'scanning' ? (
                          <><span className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" /> Authenticating...</>
                        ) : status === 'authorized' ? (
                          <><CheckCircle className="w-4.5 h-4.5" /> Authorized</>
                        ) : (
                          <>Login / Authenticate <ArrowRight className="w-4.5 h-4.5" /></>
                        )}
                      </button>
                      
                      <p className="text-xs text-center text-textSecondary mt-4">
                        New user? <button type="button" onClick={() => setUid('REG::')} className="text-[#00FFAB] hover:underline">Register Here</button>
                      </p>
                    </form>
                  )}

                  <div className="mt-6 pt-5 border-t border-border">
                    <p className="text-xs text-textSecondary mb-3 text-center">Quick demo access:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {['DEMO1234', 'A1B2C3D4'].map(id => (
                        <button key={id} onClick={() => quickLogin(id)} className="px-3 py-1.5 rounded-lg text-xs font-mono text-[#00FFAB] border border-[#00FFAB33] bg-[#00FFAB0A] hover:bg-[#00FFAB18] transition-all">
                          {id}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* ADMIN LOGIN (EMAIL/PASSWORD) */
                <>
                  <div className="text-center mb-8">
                    <h1 className="font-display font-bold text-2xl text-textPrimary tracking-wide mb-2">Admin Portal</h1>
                    <p className="text-sm text-textSecondary">Secure access for system administrators</p>
                  </div>

                  <form onSubmit={handleAdminSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-textSecondary uppercase tracking-widest">Email Address</label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-textSecondary group-focus-within:text-[#F59E0B] transition-colors" />
                        <input
                          ref={emailRef}
                          type="text"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="ADMIN"
                          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-bg border border-border text-textPrimary text-sm placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#F59E0B66] focus:shadow-[0_0_10px_#F59E0B22] transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-textSecondary uppercase tracking-widest">Password</label>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-textSecondary group-focus-within:text-[#F59E0B] transition-colors" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-bg border border-border text-textPrimary text-sm placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#F59E0B66] focus:shadow-[0_0_10px_#F59E0B22] transition-all"
                        />
                        <button 
                          type="button" 
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-textSecondary hover:text-textPrimary transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-1 pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <div className="relative flex items-center justify-center">
                          <input type="checkbox" checked={rememberMe} onChange={() => setRememberMe(!rememberMe)} className="peer sr-only" />
                          <div className="w-4 h-4 rounded border border-border bg-bg peer-checked:bg-[#F59E0B] peer-checked:border-[#F59E0B] transition-colors"></div>
                          <CheckCircle className="absolute w-3 h-3 text-bg opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-xs text-textSecondary">Remember me</span>
                      </label>
                      <a href="#" className="text-xs text-[#F59E0B] hover:text-[#FCD34D] transition-colors">Forgot password?</a>
                    </div>

                    {error && (
                      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                        <XCircle className="w-4 h-4 flex-shrink-0" />
                        {error}
                      </motion.div>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'loading' || status === 'authorized' || !email.trim() || !password.trim()}
                      className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{
                        background: status === 'authorized' ? '#4ADE80' : status === 'unauthorized' ? '#F87171' : 'linear-gradient(135deg, #F59E0B, #D97706)',
                        color: '#19222D',
                        boxShadow: status === 'loading' || status === 'idle' ? '0 0 20px #F59E0B44' : undefined,
                      }}
                    >
                      {status === 'loading' ? (
                        <><span className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" /> Authenticating...</>
                      ) : status === 'authorized' ? (
                        <><CheckCircle className="w-4.5 h-4.5" /> Authorized</>
                      ) : (
                        <>Secure Login <ArrowRight className="w-4.5 h-4.5" /></>
                      )}
                    </button>
                  </form>
                  
                  <div className="mt-6 pt-5 border-t border-border">
                    <p className="text-xs text-textSecondary mb-3 text-center">Quick demo access:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <button onClick={quickAdminLogin} className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#F59E0B] border border-[#F59E0B33] bg-[#F59E0B0A] hover:bg-[#F59E0B18] transition-all">
                        Fill Admin Credentials
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
