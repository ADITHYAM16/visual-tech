import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { progressColor } from '../../utils/formatters';

export default function MgrProfile() {
  const { user } = useAuth();

  const { data: stats } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('manager_stats')
      .select('*')
      .eq('manager_id', user?.id)
      .single();
    if (error) return null;
    return data;
  }, null, [user?.id]);

  const { data: projects } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, project_name, progress, status')
      .eq('project_manager_id', user?.id)
      .not('status', 'eq', 'Archived')
      .order('created_at', { ascending: false });
    if (error) return [];
    return data;
  }, null, [user?.id]);

  return (
    <>
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#252533]">My Profile</h1>
        <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Your account information and project overview</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col items-center gap-4 text-center">
          {user?.profile_image
            ? <img src={user.profile_image} alt={user.full_name} className="w-24 h-24 rounded-full object-cover border-4 border-[#F0ECFF]" />
            : <span className="w-24 h-24 rounded-full bg-[#F0ECFF] flex items-center justify-center border-4 border-[#F0ECFF] font-jakarta font-bold text-[#6554E8] text-3xl">{user?.full_name?.[0]}</span>
          }
          <div>
            <h2 className="font-jakarta font-bold text-xl text-[#252533]">{user?.full_name}</h2>
            <p className="font-jakarta text-sm text-[#6E6E7A] mt-0.5">Project Manager</p>
            <p className="font-jakarta text-xs text-[#6554E8] font-mono mt-0.5">{user?.employee_id}</p>
          </div>
          <div className="w-full grid grid-cols-2 gap-2">
            {[['Projects', stats?.total_projects ?? '—'], ['Team Size', stats?.team_size ?? '—']].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-[#F0ECFF] p-3 text-center">
                <p className="font-jakarta font-bold text-xl text-[#6554E8] tabular-nums">{v}</p>
                <p className="font-jakarta text-xs text-[#6E6E7A]">{k}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-4">
            <h2 className="font-jakarta font-semibold text-[#252533]">Account Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[['Full Name', user?.full_name], ['Email', user?.email], ['Employee ID', user?.employee_id], ['Role', 'Project Manager']].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-jakarta text-xs font-semibold text-[#6E6E7A]">{label}</span>
                  <span className="font-jakarta text-sm text-[#252533] px-3 py-2 rounded-lg bg-[#F9F9FB] border border-[#ECECF1]">{value || '—'}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-3">
            <h2 className="font-jakarta font-semibold text-[#252533]">Managed Projects</h2>
            <div className="flex flex-col gap-2">
              {(projects ?? []).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#F9F9FB]">
                  <span className="font-jakarta text-sm font-semibold text-[#252533] flex-1 truncate">{p.project_name}</span>
                  <div className="w-24 h-2 rounded-full bg-[#F0ECFF] overflow-hidden shrink-0">
                    <div className="h-full rounded-full" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                  </div>
                  <span className="font-jakarta text-xs text-[#6554E8] font-semibold tabular-nums w-8 text-right">{p.progress}%</span>
                </div>
              ))}
              {!(projects ?? []).length && <p className="font-jakarta text-sm text-[#6E6E7A] text-center py-4">No projects yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
