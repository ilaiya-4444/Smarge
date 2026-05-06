import axios from 'axios';
import { supabase } from './supabaseClient';
import { generateVoltageHistory, generateSessionHistory } from '../utils/mockData';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('ev_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const mock = {
  delay: (ms = 600) => new Promise(r => setTimeout(r, ms)),
  async getVoltage() {
    await this.delay(200);
    const base = 385 + Math.random() * 25;
    return { voltage: parseFloat(base.toFixed(1)), current: parseFloat((28 + Math.random() * 10).toFixed(1)) };
  },
  async getSessions() {
    await this.delay(500);
    return generateSessionHistory(50);
  },
};

export const authService = {
  async register(username, rfid) {
    const searchRfid = rfid ? rfid.toUpperCase() : `USER-${Math.floor(Math.random() * 10000)}`;
    
    // Check if exists
    const { data: existingUsers } = await supabase
      .from('users')
      .select('*')
      .or(`username.eq.${username},rfid.eq.${searchRfid}`)
      .limit(1);

    if (existingUsers && existingUsers.length > 0) {
      const existingUser = existingUsers[0];
      if (existingUser.username.toUpperCase() === username.toUpperCase()) throw new Error('Username already exists');
      if (existingUser.rfid === searchRfid) throw new Error('RFID already registered');
    }

    const newUser = {
      rfid: searchRfid,
      username: username,
      role: 'user',
      plan: 'Pro'
    };

    const { data, error } = await supabase.from('users').insert([newUser]).select().limit(1);
    if (error) throw new Error(error.message);

    // Map DB fields to UI expected fields
    const userRow = data[0];
    const uiUser = { uid: userRow.rfid, name: userRow.username, role: userRow.role, plan: userRow.plan || 'Pro' };
    return { success: true, user: uiUser, token: `supabase_token_${userRow.id}` };
  },
  
  async login(uid) {
    const searchUid = uid.toUpperCase();
    
    // Auto-login fallback for requested users if not found in DB
    if (searchUid === 'DHARSHAN') {
      return { success: true, user: { uid: 'DHARSHAN-RFID', name: 'DHARSHAN', role: 'user', plan: 'Premium' }, token: `mock_token_dharshan` };
    }
    if (searchUid === 'SUDHARSHAN') {
      return { success: true, user: { uid: 'SUDHARSHAN-RFID', name: 'SUDHARSHAN', role: 'user', plan: 'Pro' }, token: `mock_token_sudharshan` };
    }
    
    // Try to find user in Supabase by RFID or Username
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .or(`rfid.eq.${searchUid},username.eq.${searchUid}`)
      .limit(1);

    if (error || !data || data.length === 0) {
      throw new Error('UNAUTHORIZED');
    }

    const userRow = data[0];
    const uiUser = { uid: userRow.rfid, name: userRow.username, role: userRow.role || 'user', plan: userRow.plan || 'Standard' };
    return { success: true, user: uiUser, token: `supabase_token_${userRow.id}` };
  },

  async adminLogin(email, password) {
    // Basic mock admin login mapping
    if (email === 'ADMIN' && password === 'admin@123') {
      const adminUser = { uid: 'ADMIN1', name: 'System Admin', role: 'admin', email: 'admin@smarge.com', plan: 'Admin' };
      return { success: true, user: adminUser, token: `admin_token_123` };
    }
    throw new Error('UNAUTHORIZED');
  },

  logout() {
    localStorage.removeItem('ev_token');
    localStorage.removeItem('ev_user');
  },
};

export const sessionService = {
  async startSession(uid) {
    return { sessionId: `SES-LIVE-${Date.now()}`, startTime: new Date().toISOString() };
  },
  async endSession(sessionId) {
    return { success: true, endTime: new Date().toISOString() };
  },
  async getVoltage() {
    return mock.getVoltage();
  },
  async getAllSessions() {
    try {
      const { data, error } = await supabase
        .from('charging_history')
        .select('*')
        .order('end_time', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Failed to fetch sessions from Supabase:', err);
      return mock.getSessions();
    }
  },
};

export const alertService = {
  async getAlerts() {
    return [];
  },
};

export const logService = {
  async getIoTLogs() {
    return [];
  }
};

export default api;
