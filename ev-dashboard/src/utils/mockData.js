// Authorized RFID UIDs
export const AUTHORIZED_UIDS = [
  { uid: 'A1B2C3D4', name: 'Tesla Model S', plan: 'Premium', role: 'user' },
  { uid: 'E5F6G7H8', name: 'Rivian R1T', plan: 'Standard', role: 'user' },
  { uid: 'I9J0K1L2', name: 'Lucid Air', plan: 'Premium', role: 'user' },
  { uid: 'M3N4O5P6', name: 'Chevy Bolt', plan: 'Basic', role: 'user' },
  { uid: 'Q7R8S9T0', name: 'Ford F-150 Lightning', plan: 'Standard', role: 'user' },
  { uid: 'DEMO1234', name: 'Demo Vehicle', plan: 'Premium', role: 'user' },
  { uid: 'ADMIN123', name: 'System Admin', plan: 'Admin', role: 'admin', email: 'admin@smarge.com', password: 'password123' },
];

export const generateVoltageHistory = (count = 20) => {
  const data = [];
  let v = 380 + Math.random() * 20;
  for (let i = 0; i < count; i++) {
    v += (Math.random() - 0.48) * 3;
    v = Math.max(360, Math.min(420, v));
    data.push({
      time: new Date(Date.now() - (count - i) * 30000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      voltage: parseFloat(v.toFixed(1)),
      current: parseFloat((v > 390 ? 32 : 28 + Math.random() * 8).toFixed(1)),
    });
  }
  return data;
};

export const generateDailyUsage = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    day,
    sessions: Math.floor(Math.random() * 12) + 2,
    energy: parseFloat((Math.random() * 80 + 20).toFixed(1)),
  }));
};

export const generateSessionHistory = (count = 40) => {
  const statuses = ['Completed', 'Completed', 'Completed', 'Interrupted', 'Completed'];
  const sessions = [];
  for (let i = 0; i < count; i++) {
    const uid = AUTHORIZED_UIDS[Math.floor(Math.random() * AUTHORIZED_UIDS.length)];
    const start = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
    const duration = Math.floor(Math.random() * 90 + 15);
    const end = new Date(start.getTime() + duration * 60000);
    sessions.push({
      id: `SES-${1000 + i}`,
      userId: uid.uid,
      userName: uid.name,
      plan: uid.plan,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      duration,
      energy: parseFloat((duration * 0.8 + Math.random() * 5).toFixed(2)),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      voltage: parseFloat((385 + Math.random() * 25).toFixed(1)),
    });
  }
  return sessions.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
};

export const SYSTEM_ALERTS = [
  { id: 1, type: 'warning', message: 'Voltage spike detected at Station 2', time: '2 min ago' },
  { id: 2, type: 'info', message: 'Scheduled maintenance: Tonight 2-4 AM', time: '1 hr ago' },
  { id: 3, type: 'success', message: 'Station 1 firmware updated to v3.2.1', time: '3 hr ago' },
  { id: 4, type: 'error', message: 'Station 3 connection timeout', time: '5 hr ago' },
];
