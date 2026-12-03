import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { RefreshCw } from 'lucide-react';

export default function TeamMembers() {
  const { user } = useAuth();

  // Get developers assigned to this manager's projects
  const { data: members, loading, error, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('team_workload')
      .select('*')
      .eq('role', 'developer')
      .order('full_name');
    if (error) throw error;
    return data;
  });

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Team Members</h1>
          <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Your development team overview</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#ECECF1] text-[#6E6E7A] hover:bg-[#F0ECFF]"><RefreshCw size={15} className={loading ? 'animate-spin' : ''} /></button>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FDECEE] text-[#A8242F] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-56 bg-white rounded-xl border border-[#ECECF1] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(members ?? []).map(m => {
            const workloadPct = m.total_tasks > 0 ? Math.min(100, Math.round((m.active_tasks / m.total_tasks) * 100)) : 0;
            return (
              <article key={m.id} className="bg-white rounded-xl border border-[#ECECF1] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {m.profile_image
                    ? <img src={m.profile_image} alt={m.full_name} className="w-12 h-12 rounded-full object-cover border-2 border-[#F0ECFF] shrink-0" />
                    : <div className="w-12 h-12 rounded-full bg-[#F0ECFF] flex items-center justify-center border-2 border-[#F0ECFF] shrink-0 font-jakarta font-bold text-[#6554E8] text-lg">{m.full_name?.[0]}</div>
                  }
                  <div className="min-w-0">
                    <p className="font-jakarta font-semibold text-[#252533] truncate">{m.full_name}</p>
                    <p className="font-jakarta text-xs text-[#6E6E7A]">{m.email}</p>
                    {m.employee_id && <p className="font-jakarta text-[11px] text-[#6554E8] font-mono">{m.employee_id}</p>}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-jakarta text-xs text-[#6E6E7A]">Current Workload</span>
                    <span className="font-jakarta text-xs font-semibold text-[#6554E8] tabular-nums">{m.active_tasks} active tasks</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F0ECFF] overflow-hidden">
                    <div className="h-full rounded-full bg-[#6554E8] transition-all duration-500" style={{ width: `${workloadPct}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[['Active', m.active_tasks, '#F0ECFF', '#6554E8'], ['Completed', m.completed_tasks, '#E8F8F2', '#20A77A']].map(([label, val, bg, color]) => (
                    <div key={label} className="rounded-lg p-2.5 text-center" style={{ background: bg }}>
                      <p className="font-jakarta font-bold text-lg tabular-nums" style={{ color }}>{val}</p>
                      <p className="font-jakarta text-[11px]" style={{ color }}>{label}</p>
                    </div>
                  ))}
                </div>

                {m.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.skills.slice(0, 4).map(skill => (
                      <span key={skill} className="px-2 py-0.5 rounded-full bg-[#F0ECFF] text-[#6554E8] font-jakarta text-[11px] font-semibold">{skill}</span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
          {!(members ?? []).length && <p className="col-span-3 py-12 text-center font-jakarta text-sm text-[#6E6E7A]">No team members found.</p>}
        </div>
      )}
    </>
  );
}
