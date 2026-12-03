import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { activityService } from '../../services/activityService';
import { RefreshCw } from 'lucide-react';

const typeIcons  = { project: '📁', task: '✅', user: '👤', milestone: '🎯', auth: '🔐' };
const typeColors = {
  project:   'bg-[#EBF4FE] text-[#1E40AF]',
  task:      'bg-[#E8F8F2] text-[#136F50]',
  user:      'bg-[#F0ECFF] text-[#4B3C8F]',
  milestone: 'bg-[#FEF3C7] text-[#78350F]',
  auth:      'bg-[#FDECEE] text-[#A8242F]',
};

export default function MgrActivity() {
  const { user } = useAuth();
  const { data: logs, loading, error, refetch } = useSupabase(
    () => activityService.getAll(50),
    cb => activityService.subscribe(cb)
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Activity Logs</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Project and team activity history</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      <div className="bg-white rounded-xl border border-[#ECECF1] flex flex-col divide-y divide-[#ECECF1]">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">{[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-[#F9F9FB] rounded-lg animate-pulse" />)}</div>
        ) : (logs ?? []).length ? (logs ?? []).map(a => (
          <div key={a.id} className="flex items-center gap-4 p-4 hover:bg-[#F9F9FB] transition-colors">
            <span className="text-xl shrink-0">{typeIcons[a.entity_type] ?? '🔔'}</span>
            <div className="flex-1 min-w-0">
              <p className="font-jakarta text-sm text-[#252533]"><span className="font-semibold">{a.user}</span> {a.action}</p>
              {a.entity_name && <p className="font-jakarta text-xs text-[#6554E8] mt-0.5">{a.entity_name}</p>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {a.entity_type && <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold capitalize ${typeColors[a.entity_type] || 'bg-gray-100 text-gray-700'}`}>{a.entity_type}</span>}
              <span className="font-jakarta text-xs text-[#6E6E7A]">{new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
        )) : <p className="py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No activity yet.</p>}
      </div>
    </>
  );
}
