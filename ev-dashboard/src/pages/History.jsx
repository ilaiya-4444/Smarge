import { useState, useMemo } from 'react';
import { History, Search, Filter, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import Card, { CardHeader } from '../components/Card';
import { useApp } from '../context/AppContext';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';

const PAGE_SIZE = 10;

export default function SessionHistory() {
  const { user } = useApp();
  const { chargingHistory } = useSupabaseRealtime();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!chargingHistory) return [];
    return chargingHistory.filter(s => {
      const q = search.toLowerCase();
      const matchSearch = !search || 
        String(s.username || '').toLowerCase().includes(q) ||
        String(s.rfid || '').toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || true; // Adjust if status is added to charging_history table
      return matchSearch && matchStatus;
    });
  }, [chargingHistory, search, statusFilter]);

  const pages = Math.ceil(filtered.length / PAGE_SIZE) || 1;
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCSV = () => {
    const header = 'ID,User Name,Start Time,End Time,Duration,Units (kWh),Cost ($)';
    const rows = filtered.map(s => {
      const dateOpts = { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      const parse = (str) => {
        if (!str) return null;
        const normalized = (str.includes('Z') || str.includes('+')) ? str : str.replace(' ', 'T') + 'Z';
        return new Date(normalized);
      };
      const startStr = s.start_time ? parse(s.start_time).toLocaleString('en-IN', dateOpts) : '';
      const endStr = s.end_time ? parse(s.end_time).toLocaleString('en-IN', dateOpts) : '';
      return `${s.id || ''},${s.username || ''},${startStr},${endStr},${s.duration || ''},${s.units_used || ''},${s.cost || ''}`;
    }).join('\n');
    const blob = new Blob([`${header}\n${rows}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'charging_sessions.csv'; a.click();
  };

  const fmt = (iso) => {
    if (!iso) return '--';
    const normalized = (iso.includes('Z') || iso.includes('+')) ? iso : iso.replace(' ', 'T') + 'Z';
    return new Date(normalized).toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-textPrimary tracking-wide">Session History</h1>
          <p className="text-sm text-textSecondary mt-1">{filtered.length} sessions found via Supabase</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00FFAB] text-bg text-sm font-semibold hover:bg-[#00CC88] transition-all" style={{ boxShadow: '0 0 15px #00FFAB44' }}>
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      <Card className="p-5">
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textSecondary" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by username or RFID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bg border border-border text-textPrimary text-sm placeholder:text-[#4A5A6A] focus:outline-none focus:border-[#00FFAB66] transition-all"
            />
          </div>
          <div className="flex gap-2 p-1 bg-bg rounded-xl border border-border">
            {['All', 'Completed', 'Interrupted'].map(s => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${statusFilter === s ? 'bg-[#00FFAB] text-bg' : 'text-textSecondary hover:text-white'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                {['Session ID', 'User / RFID', 'Start Time', 'Duration', 'Energy', 'Cost', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-textSecondary uppercase tracking-widest whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!chargingHistory ? (
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="border-b border-border">
                    {Array.from({ length: 7 }, (_, j) => (
                      <td key={j} className="px-4 py-3"><div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} /></td>
                    ))}
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-textSecondary">No sessions found</td></tr>
              ) : (
                paginated.map((s, i) => {
                  return (
                    <tr key={s.id || i} className="border-b border-border table-row-hover">
                      <td className="px-4 py-3 font-mono text-xs text-[#00FFAB]">{s.id || `SES-${i}`}</td>
                      <td className="px-4 py-3">
                        <div className="text-textPrimary font-medium text-xs">{s.username || 'Unknown'}</div>
                        {s.rfid && <div className="text-textSecondary font-mono text-xs">{s.rfid}</div>}
                      </td>
                      <td className="px-4 py-3 text-textSecondary text-xs whitespace-nowrap">{fmt(s.start_time)}</td>
                      <td className="px-4 py-3 font-mono text-xs text-textPrimary">{s.duration || '--'} min</td>
                      <td className="px-4 py-3 font-mono text-xs text-textPrimary">{s.units_used || '0'} kWh</td>
                      <td className="px-4 py-3 font-mono text-xs text-[#60A5FA]">{s.cost ? `$${s.cost}` : '--'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-lg text-xs font-semibold border bg-[#00FFAB15] text-[#00FFAB] border-[#00FFAB33]`}>
                          Completed
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <span className="text-xs text-textSecondary">Page {page} of {pages} · {filtered.length} records</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                className="p-2 rounded-lg border border-border text-textSecondary hover:text-white disabled:opacity-40 transition-all">
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(5, pages) }, (_, i) => {
                const n = Math.max(1, Math.min(pages - 4, page - 2)) + i;
                return (
                  <button key={n} onClick={() => setPage(n)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${n === page ? 'bg-[#00FFAB] text-bg' : 'border border-border text-textSecondary hover:text-white'}`}>
                    {n}
                  </button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(pages, p+1))} disabled={page === pages}
                className="p-2 rounded-lg border border-border text-textSecondary hover:text-white disabled:opacity-40 transition-all">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
