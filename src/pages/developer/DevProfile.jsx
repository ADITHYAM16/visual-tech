import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { progressColor } from '../../utils/formatters';
import { projectService } from '../../services/projectService';
import { FolderKanban } from 'lucide-react';

const statusColors = {
  'In Progress': 'bg-[#A9DDD6] text-[#073B3B]',
  Planning:      'bg-[#C9C9EF] text-[#073B3B]',
  Completed:     'bg-[#D8EFB7] text-[#073B3B]',
  'On Hold':     'bg-[#F2BFC8] text-[#073B3B]',
};

export default function DevProfile() {
  const { user } = useAuth();

  const { data: stats } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('developer_stats')
      .select('*')
      .eq('developer_id', user?.id)
      .single();
    if (error) return null;
    return data;
  }, null, [user?.id]);

  const { data: projects, loading: projectsLoading } = useSupabase(
    () => projectService.getByDeveloper(user?.id),
    null,
    [user?.id]
  );

  return (
    <>
      <div>
        <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">My Profile</h1>
        <p className="font-instrument text-sm text-[#516261] mt-1">Your developer profile and workspace overview</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col items-center gap-4 text-center">
          <div className="relative">
            {user?.profile_image
              ? <img src={user.profile_image} alt={user.full_name} className="w-24 h-24 rounded-full object-cover border-4 border-[#EAF5F2]" />
              : <span className="w-24 h-24 rounded-full bg-[#D8F0E8] flex items-center justify-center border-4 border-[#EAF5F2] font-wix font-bold text-[#073B3B] text-3xl">{user?.full_name?.[0]}</span>
            }
            <span className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-[#20A77A] border-2 border-white" />
          </div>
          <div>
            <h2 className="font-wix font-bold text-xl text-[#183B3B]">{user?.full_name}</h2>
            <p className="font-instrument text-sm text-[#516261] mt-0.5">Senior Full-Stack Developer</p>
            <p className="font-instrument text-xs text-[#073B3B] font-mono mt-0.5">{user?.employee_id}</p>
          </div>
          <div className="w-full grid grid-cols-2 gap-2">
            {[['Active Tasks', stats?.inprogress_tasks ?? 0, 'bg-[#A9DDD6]'], ['Completed', stats?.completed_tasks ?? 0, 'bg-[#D8EFB7]']].map(([k, v, bg]) => (
              <div key={k} className={`rounded-xl ${bg} p-3 text-center`}>
                <p className="font-wix font-bold text-xl text-[#073B3B] tabular-nums">{v}</p>
                <p className="font-instrument text-xs text-[#073B3B]">{k}</p>
              </div>
            ))}
          </div>
          {user?.skills?.length > 0 && (
            <div className="w-full flex flex-wrap gap-1.5 justify-center">
              {user.skills.map(s => (
                <span key={s} className="px-2.5 py-0.5 rounded-full bg-[#EAF5F2] border border-[#D4E6E5] text-[#073B3B] font-instrument text-[11px] font-semibold">{s}</span>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
            <h2 className="font-wix font-semibold text-[#183B3B]">Account Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[['Full Name', user?.full_name], ['Email', user?.email], ['Employee ID', user?.employee_id], ['Role', 'Developer']].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-instrument text-xs font-semibold text-[#516261]">{label}</span>
                  <span className="font-instrument text-sm text-[#183B3B] px-3 py-2 rounded-xl bg-[#EAF5F2] border border-[#D4E6E5]">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#D8F0E8] text-[#073B3B] inline-flex items-center justify-center"><FolderKanban size={16} /></span>
              <h2 className="font-wix font-semibold text-[#183B3B]">Assigned Projects</h2>
              <span className="ml-auto px-2.5 py-0.5 rounded-full bg-[#EAF5F2] border border-[#D4E6E5] font-instrument text-xs font-semibold text-[#073B3B] tabular-nums">{(projects ?? []).length}</span>
            </div>

            {projectsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[...Array(2)].map((_, i) => <div key={i} className="h-36 rounded-xl bg-[#EAF5F2] animate-pulse" />)}
              </div>
            ) : (projects ?? []).length === 0 ? (
              <p className="font-instrument text-sm text-[#516261] text-center py-6">No projects assigned yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(projects ?? []).map(p => (
                  <article key={p.id} className="rounded-xl border border-[#D4E6E5] bg-[#EAF5F2] p-4 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-wix font-semibold text-sm text-[#183B3B] truncate">{p.project_name}</p>
                        {p.project_code && <p className="font-instrument text-[11px] font-mono text-[#073B3B]">{p.project_code}</p>}
                      </div>
                      <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-instrument text-[11px] font-semibold ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
                    </div>
                    {p.description && <p className="font-instrument text-xs text-[#516261] line-clamp-2">{p.description}</p>}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <span className="font-instrument text-xs text-[#516261]">Progress</span>
                        <span className="font-instrument text-xs font-semibold text-[#183B3B] tabular-nums">{p.progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-instrument text-[#516261] pt-1 border-t border-[#D4E6E5]">
                      <span>PM: <span className="font-semibold text-[#183B3B]">{p.manager_name}</span></span>
                      <span>Due: <span className="font-semibold text-[#183B3B]">{p.deadline || '—'}</span></span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
