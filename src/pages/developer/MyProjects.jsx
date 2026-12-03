import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { supabase } from '../../lib/supabase';
import { progressColor } from '../../utils/formatters';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

const statusColors = {
  'In Progress': 'bg-[#A9DDD6] text-[#073B3B]',
  Planning:      'bg-[#C9C9EF] text-[#073B3B]',
  Completed:     'bg-[#D8EFB7] text-[#073B3B]',
  'On Hold':     'bg-[#F2BFC8] text-[#073B3B]',
};

export default function MyProjects() {
  const { user } = useAuth();

  const { data: projects, loading, error, refetch } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('project_members')
      .select('projects(id, project_name, description, project_code, status, progress, deadline, team_size, project_manager_id, users!projects_project_manager_id_fkey(full_name))')
      .eq('user_id', user?.id);
    if (error) throw error;
    return data
      .map(pm => pm.projects)
      .filter(Boolean)
      .filter(p => p.status !== 'Archived')
      .map(p => ({ ...p, manager_name: p.users?.full_name ?? 'Unassigned' }));
  }, null, [user?.id]);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-wix font-bold text-[28px] text-[#183B3B]">My Projects</h1>
          <p className="font-instrument text-sm text-[#516261] mt-1">Projects you are currently assigned to</p>
        </div>
        <button onClick={refetch} className="p-2 rounded-full bg-white border border-[#D4E6E5] text-[#516261] hover:bg-[#E2F4F3]"><RefreshCw size={16} /></button>
      </div>

      {error && <p className="px-4 py-3 rounded-xl bg-[#F2BFC8] text-[#B3261E] font-instrument text-sm">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <div key={i} className="h-52 bg-white rounded-xl border border-[#D4E6E5] animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(projects ?? []).map(p => (
            <article key={p.id} className="bg-white rounded-xl border border-[#D4E6E5] p-5 flex flex-col gap-4 dev-card-shadow">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-wix font-semibold text-[#183B3B] truncate">{p.project_name}</h3>
                  {p.project_code && <p className="font-instrument text-[11px] font-mono text-[#073B3B]">{p.project_code}</p>}
                </div>
                <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-instrument text-[11px] font-semibold ${statusColors[p.status] || 'bg-gray-100 text-gray-700'}`}>{p.status}</span>
              </div>
              <p className="font-instrument text-xs text-[#516261] line-clamp-2">{p.description}</p>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-instrument text-xs text-[#516261]">Progress</span>
                  <span className="font-instrument text-xs font-semibold text-[#183B3B] tabular-nums">{p.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#EAF5F2] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${p.progress}%`, background: progressColor(p.progress) }} />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs font-instrument text-[#516261]">
                <span>PM: <span className="font-semibold text-[#183B3B]">{p.manager_name}</span></span>
                <span>{p.team_size} members</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-[#D4E6E5]">
                <span className="font-instrument text-xs text-[#516261]">Due: <span className="font-semibold text-[#183B3B]">{p.deadline || '—'}</span></span>
                <Link to="/developer/tasks" className="inline-flex items-center gap-1 font-instrument text-xs font-semibold text-[#073B3B] hover:underline">
                  View Tasks <ArrowRight size={12} />
                </Link>
              </div>
            </article>
          ))}
          {!(projects ?? []).length && <p className="col-span-3 py-12 text-center font-instrument text-sm text-[#516261]">You are not assigned to any projects yet.</p>}
        </div>
      )}
    </>
  );
}
