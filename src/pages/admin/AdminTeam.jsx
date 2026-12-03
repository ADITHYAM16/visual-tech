import { useState } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';

const roleColors = {
  manager:   'bg-[#FEF3C7] text-[#78350F]',
  developer: 'bg-[#EBF4FE] text-[#1E40AF]',
};

export default function AdminTeam() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const { data: members, loading, error, refetch } = useSupabase(async () => {
    let q = supabase.from('team_workload').select('*').order('full_name');
    if (roleFilter) q = q.eq('role', roleFilter);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }, null, [roleFilter]);

  const filtered = (members ?? []).filter(m =>
    !search || m.full_name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">Team Management</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Developers and managers across all projects</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-lg border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Stats bar */}
      {members && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            ['Total Members', members.length, '#EAE4FF', '#4B3C8F'],
            ['Developers', members.filter(m => m.role === 'developer').length, '#EBF4FE', '#1E40AF'],
            ['Managers', members.filter(m => m.role === 'manager').length, '#FEF3C7', '#78350F'],
            ['Active', members.filter(m => m.account_status === 'active').length, '#DCFCE7', '#14532D'],
          ].map(([label, val, bg, color]) => (
            <div key={label} className="rounded-xl p-4 text-center adm-soft-card-shadow" style={{ background: bg }}>
              <p className="font-jakarta font-bold text-2xl tabular-nums" style={{ color }}>{val}</p>
              <p className="font-jakarta text-xs mt-0.5" style={{ color }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#484554] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </div>
        <div className="flex gap-2">
          {[['', 'All'], ['developer', 'Developers'], ['manager', 'Managers']].map(([val, label]) => (
            <button key={val} onClick={() => setRoleFilter(val)}
              className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold transition-colors ${roleFilter === val ? 'bg-[#6D4AFE] text-white' : 'bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="px-4 py-3 rounded-lg bg-[#FEE2E2] text-[#DC2626] font-jakarta text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl animate-pulse adm-soft-card-shadow" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(m => {
            const workloadPct = m.total_tasks > 0 ? Math.round((m.active_tasks / m.total_tasks) * 100) : 0;
            return (
              <article key={m.id} className="bg-white rounded-xl adm-soft-card-shadow p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {m.profile_image
                    ? <img src={m.profile_image} alt={m.full_name} className="w-12 h-12 rounded-full object-cover border-2 border-[#EAE4FF] shrink-0" />
                    : <div className="w-12 h-12 rounded-full bg-[#EAE4FF] flex items-center justify-center border-2 border-[#EAE4FF] shrink-0 font-jakarta font-bold text-[#4B3C8F] text-lg">{m.full_name?.[0]}</div>
                  }
                  <div className="min-w-0">
                    <p className="font-jakarta font-semibold text-[#1C1A23] truncate">{m.full_name}</p>
                    <p className="font-jakarta text-xs text-[#484554]">{m.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-full font-jakarta text-[11px] font-semibold capitalize ${roleColors[m.role] || 'bg-gray-100 text-gray-700'}`}>{m.role}</span>
                      {m.employee_id && <span className="font-jakarta text-[11px] font-mono text-[#6D4AFE]">{m.employee_id}</span>}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    ['Projects', m.project_count, '#EAE4FF', '#4B3C8F'],
                    ['Active', m.active_tasks, '#EBF4FE', '#1E40AF'],
                    ['Done', m.completed_tasks, '#DCFCE7', '#14532D'],
                  ].map(([label, val, bg, color]) => (
                    <div key={label} className="rounded-lg p-2 text-center" style={{ background: bg }}>
                      <p className="font-jakarta font-bold text-lg tabular-nums" style={{ color }}>{val}</p>
                      <p className="font-jakarta text-[11px]" style={{ color }}>{label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-jakarta text-xs text-[#484554]">Workload</span>
                    <span className="font-jakarta text-xs font-semibold text-[#1C1A23] tabular-nums">{workloadPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F1ECF8] overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${workloadPct}%`, background: workloadPct > 80 ? '#DC2626' : workloadPct > 60 ? '#F59E0B' : '#6D4AFE' }} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-jakarta pt-1 border-t border-[#DCD6E8]">
                  <span className="text-[#484554]">Status</span>
                  <span className={`px-2.5 py-0.5 rounded-full font-semibold ${m.account_status === 'active' ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEE2E2] text-[#DC2626]'}`}>{m.account_status}</span>
                </div>
              </article>
            );
          })}
          {!filtered.length && <p className="col-span-3 py-12 text-center font-jakarta text-sm text-[#484554]">No team members found.</p>}
        </div>
      )}
    </>
  );
}
