import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSupabase } from '../../hooks/useSupabase';
import { taskService } from '../../services/taskService';
import { activityService } from '../../services/activityService';
import { supabase } from '../../lib/supabase';

export default function TaskAssignment() {
  const { user } = useAuth();

  const { data: projects } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, project_name')
      .eq('project_manager_id', user?.id)
      .not('status', 'eq', 'Archived')
      .order('project_name');
    if (error) throw error;
    return data;
  }, null, [user?.id]);

  const { data: developers } = useSupabase(async () => {
    const { data, error } = await supabase
      .from('users')
      .select('id, full_name')
      .eq('role', 'developer')
      .eq('account_status', 'active')
      .order('full_name');
    if (error) throw error;
    return data;
  });

  const EMPTY = { project_id: '', task_title: '', assigned_to: '', priority: 'Medium', start_date: '', due_date: '', description: '' };
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.project_id || !form.task_title || !form.assigned_to) return setError('Project, title and assignee are required.');
    setSaving(true); setError('');
    try {
      const task = await taskService.create({ ...form, created_by: user.id });
      await activityService.log(user.id, 'Assigned task', 'task', task.id, task.task_title);
      setSaved(true);
      setForm(EMPTY);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div>
        <h1 className="font-jakarta font-bold text-2xl text-[#252533]">Task Assignment</h1>
        <p className="font-jakarta text-sm text-[#6E6E7A] mt-1">Create and assign tasks to your team members</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#ECECF1] p-6 flex flex-col gap-5">
          {saved && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-[#E8F8F2] text-[#136F50]">
              <CheckCircle2 size={16} /><span className="font-jakarta text-sm font-semibold">Task assigned successfully!</span>
            </div>
          )}
          {error && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Select Project *</span>
              <select required value={form.project_id} onChange={e => setForm(f => ({ ...f, project_id: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                <option value="">Choose a project...</option>
                {(projects ?? []).map(p => <option key={p.id} value={p.id}>{p.project_name}</option>)}
              </select>
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Task Title *</span>
              <input required type="text" placeholder="Enter task title..." value={form.task_title} onChange={e => setForm(f => ({ ...f, task_title: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Assign To *</span>
              <select required value={form.assigned_to} onChange={e => setForm(f => ({ ...f, assigned_to: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                <option value="">Select developer...</option>
                {(developers ?? []).map(d => <option key={d.id} value={d.id}>{d.full_name}</option>)}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Priority</span>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]">
                {['Low', 'Medium', 'High', 'Critical'].map(p => <option key={p}>{p}</option>)}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Start Date</span>
              <input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Due Date</span>
              <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8]" />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="font-jakarta text-xs font-semibold text-[#252533]">Instructions</span>
              <textarea rows={4} placeholder="Add task instructions or notes..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="px-3 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm text-[#252533] placeholder:text-[#6E6E7A] focus:outline-none focus:ring-2 focus:ring-[#6554E8]/20 focus:border-[#6554E8] resize-none" />
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setForm(EMPTY)} className="flex-1 py-2.5 rounded-lg border border-[#ECECF1] font-jakarta text-sm font-semibold text-[#6E6E7A] hover:bg-[#F9F9FB] transition-colors">Clear</button>
            <button type="submit" disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#6554E8] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors disabled:opacity-60">{saving ? 'Assigning…' : 'Assign Task'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
