import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { progressColor } from '../../utils/formatters';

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

  const { data: projects } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('project_members')
      .select('projects(id, project_name, progress, status)')
      .eq('user_id', user?.id);
    if (error) return [];
    return data.map(pm => pm.projects).filter(p => p && p.status !== 'Archived');
  }, null, [user?.id]);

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

          <div className="bg-white rounded-xl border border-[#D4E6E5] dev-card-shadow p-6 flex flex-col gap-3">
            <h2 className="font-wix font-semibold text-[#183B3B]">Assigned Projects</h2>
            <div className="flex flex-col gap-2">
              {(projects ?? []).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#EAF5F2] border border-[#D4E6E5]">
                  <span className="font-instrument text-sm font-semibold text-[#183B3B] flex-1 truncate">{p.project_name}</span>
                  <div className="w-20 h-2 rounded-full bg-white overflow-hidden shrink-0">
                    <div className="h-full rounded-full" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                  </div>
                  <span className="font-instrument text-xs text-[#073B3B] font-semibold tabular-nums w-8 text-right">{p.progress}%</span>
                </div>
              ))}
              {!(projects ?? []).length && <p className="font-instrument text-sm text-[#516261] text-center py-4">No projects assigned yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
