import { useState, useEffect, useCallback } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { adminActivityService } from '../../services/admin/adminActivityService';

const ENTITY_TYPES = ['project', 'task', 'user', 'milestone', 'auth'];
const typeIcons   = { project: '📁', task: '✅', user: '👤', milestone: '🎯', auth: '🔐' };
const typeColors  = {
  project:   'bg-[#EBF4FE] text-[#1E40AF]',
  task:      'bg-[#DCFCE7] text-[#14532D]',
  user:      'bg-[#EAE4FF] text-[#4B3C8F]',
  milestone: 'bg-[#FEF3C7] text-[#78350F]',
  auth:      'bg-[#FEE2E2] text-[#DC2626]',
};

const PAGE_SIZE = 30;

export default function AdminActivity() {
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await adminActivityService.getAll({
        entityType: typeFilter || null,
        search,
        page,
        pageSize: PAGE_SIZE,
      });
      setLogs(result.logs);
      setTotal(result.total);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, search, page]);

  useEffect(() => { load(); }, [load]);

  // Realtime: prepend new logs
  useEffect(() => {
    const ch = adminActivityService.subscribe(() => load());
    return () => ch.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFilterChange(val) { setTypeFilter(val); setPage(0); }
  function handleSearch(val) { setSearch(val); setPage(0); }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Activity Logs</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Complete audit trail of all system events</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-jakarta text-xs text-[#484554]">{total} events</span>
          <button onClick={load} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#484554] pointer-events-none" />
          <input value={search} onChange={e => handleSearch(e.target.value)} placeholder="Search actions..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['', ...ENTITY_TYPES].map(t => (
            <button key={t || 'all'} onClick={() => handleFilterChange(t)}
              className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold capitalize transition-colors ${typeFilter === t ? 'bg-[#6D4AFE] text-white' : 'bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]'}`}>
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">{error}</p>}

      <div className="bg-white rounded-xl adm-soft-card-shadow flex flex-col divide-y divide-[#DCD6E8]">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">
            {[...Array(8)].map((_, i) => <div key={i} className="h-12 bg-[#F7F1FE] rounded-lg animate-pulse" />)}
          </div>
        ) : logs.length ? logs.map(a => (
          <div key={a.id} className="flex items-center gap-4 p-4 hover:bg-[#F7F1FE]/50 transition-colors">
            <span className="text-xl shrink-0">{typeIcons[a.entity_type] ?? '🔔'}</span>
            <div className="flex items-center gap-2.5 shrink-0">
              {a.user_image
                ? <img src={a.user_image} alt={a.user_name} className="w-8 h-8 rounded-full object-cover" />
                : <span className="w-8 h-8 rounded-full bg-[#EAE4FF] flex items-center justify-center font-jakarta text-xs font-bold text-[#4B3C8F]">{a.user_name?.[0]}</span>
              }
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-jakarta text-sm text-[#1C1A23]">
                <span className="font-semibold">{a.user_name}</span> {a.action}
                {a.entity_name && <span className="text-[#6D4AFE]"> — {a.entity_name}</span>}
              </p>
              {a.user_role && <p className="font-jakarta text-[11px] text-[#484554] capitalize mt-0.5">{a.user_role}</p>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {a.entity_type && (
                <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold capitalize ${typeColors[a.entity_type] || 'bg-gray-100 text-gray-700'}`}>{a.entity_type}</span>
              )}
              <span className="font-jakarta text-xs text-[#484554]">
                {new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        )) : (
          <p className="py-12 text-center font-jakarta text-sm text-[#484554]">No activity found.</p>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="font-jakarta text-xs text-[#484554]">Page {page + 1} of {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
              className="px-3 py-1.5 rounded-lg border border-[#DCD6E8] font-jakarta text-xs font-semibold text-[#484554] hover:bg-[#EAE4FF] disabled:opacity-40 transition-colors">
              Previous
            </button>
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
              className="px-3 py-1.5 rounded-lg border border-[#DCD6E8] font-jakarta text-xs font-semibold text-[#484554] hover:bg-[#EAE4FF] disabled:opacity-40 transition-colors">
              Next
            </button>
          </div>
        </div>
      )}
    </>
  );
}
