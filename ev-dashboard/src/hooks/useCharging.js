import { useState, useEffect, useRef, useCallback } from 'react';
import { sessionService } from '../services/api';

export function useRealtimeVoltage(active = true) {
  const [voltage, setVoltage] = useState(0);
  const [current, setCurrent] = useState(0);
  const [power, setPower] = useState(0);
  const [history, setHistory] = useState([]);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!active) {
      setVoltage(0);
      setCurrent(0);
      setPower(0);
      return;
    }

    // Initial values
    let currentVoltage = 395.2;
    let currentAmps = 31.4;

    const generateTelemetry = () => {
      // Simulate realistic fluctuation
      currentVoltage = currentVoltage + (Math.random() * 2 - 1);
      if (currentVoltage > 410) currentVoltage = 410;
      if (currentVoltage < 380) currentVoltage = 380;

      currentAmps = currentAmps + (Math.random() * 1 - 0.5);
      if (currentAmps > 32) currentAmps = 32;
      if (currentAmps < 28) currentAmps = 28;

      const pwr = (currentVoltage * currentAmps) / 1000; // in kW

      setVoltage(parseFloat(currentVoltage.toFixed(1)));
      setCurrent(parseFloat(currentAmps.toFixed(1)));
      setPower(parseFloat(pwr.toFixed(2)));

      setHistory(prev => {
        const next = [...prev, {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          voltage: parseFloat(currentVoltage.toFixed(1)),
          current: parseFloat(currentAmps.toFixed(1)),
          power: parseFloat(pwr.toFixed(2))
        }];
        return next.slice(-40); // Keep last 40 data points for smooth graphs
      });
    };

    // Pre-fill history to avoid empty graphs initially
    const initialHistory = [];
    const now = new Date();
    for (let i = 40; i >= 0; i--) {
      const pastTime = new Date(now.getTime() - i * 1000);
      initialHistory.push({
        time: pastTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        voltage: 395 + (Math.random() * 2 - 1),
        current: 31 + (Math.random() * 1 - 0.5),
        power: (395 * 31) / 1000
      });
    }
    setHistory(initialHistory);

    generateTelemetry();
    timerRef.current = setInterval(generateTelemetry, 1000);
    
    return () => clearInterval(timerRef.current);
  }, [active]);

  return { voltage, current, power, history };
}

export function useSessionTimer(startTime) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!startTime) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - new Date(startTime).getTime()) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startTime]);

  const fmt = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  return fmt(elapsed);
}

export function useClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export function useSessionData() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    const data = await sessionService.getAllSessions();
    setSessions(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  return { sessions, loading, refetch: fetchSessions };
}
