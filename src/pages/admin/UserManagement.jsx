import { useState } from 'react';
import { Search, Plus, CheckCircle2, XCircle, Pencil, UserCheck, UserX, Trash2 } from 'lucide-react';
import { useSupabase } from '../../hooks/useSupabase';
import { userService } from '../../services/userService';

const roleColors = {
  admin: 'bg-[#DCFCE7] text-[#14532D]',
  manager: 'bg-[#FEF3C7] text-[#78350F]',
  developer: 'bg-[#EBF4FE] text-[#1E40AF]',
};

const EMPTY_FORM = { full_name: '', email: '', password: '', role: 'developer', employee_id: '' };

export default function UserManagement() {
  const { data: users, loading, error, refetch } = useSupabase(
    () => userService.getAll(),
    (cb) => userService.subscribe(cb)
  );

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const roles = ['All', 'admin', 'manager', 'developer'];
  const filtered = (users ?? []).filter(u =>
    (roleFilter === 'All' || u.role === roleFilter) &&
    (u.full_name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  );

  function openCreate() {
    setEditUser(null);
    setForm(EMPTY_FORM);
    setModalError('');
    setShowModal(true);
  }

  function openEdit(u) {
    setEditUser(u);
    setForm({ full_name: u.full_name, email: u.email, password: '', role: u.role, employee_id: u.employee_id ?? '' });
    setModalError('');
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.full_name || !form.email) return setModalError('Name and email are required.');
    if (!editUser && !form.password) return setModalError('Password is required.');
    setSaving(true);
    setModalError('');
    try {
      if (editUser) {
        await userService.update(editUser.id, {
          full_name: form.full_name,
          role: form.role,
          employee_id: form.employee_id,
        });
      } else {
        await userService.createUser(form);
      }
      setShowModal(false);
      refetch();
    } catch (err) {
      setModalError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(u) {
    await userService.toggleStatus(u.id, u.account_status);
    refetch();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await userService.deleteUser(deleteTarget.id);
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-jakarta font-bold text-2xl text-[#1C1A23]">User Management</h1>
          <p className="font-jakarta text-sm text-[#484554] mt-1">Manage all Visual Tech accounts and roles</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors">
          <Plus size={16} /><span>Add User</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#484554] pointer-events-none" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#DCD6E8] bg-white font-jakarta text-sm text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {roles.map(r => (
            <button key={r} onClick={() => setRoleFilter(r)} className={`px-3 py-1.5 rounded-lg font-jakarta text-xs font-semibold capitalize transition-colors ${roleFilter === r ? 'bg-[#6D4AFE] text-white' : 'bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF]'}`}>{r}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl adm-soft-card-shadow overflow-hidden">
        {loading && <p className="py-12 text-center font-jakarta text-sm text-[#484554]">Loading...</p>}
        {error && <p className="py-12 text-center font-jakarta text-sm text-red-500">{error}</p>}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#DCD6E8] bg-[#F7F1FE]">
                  {['Member', 'Email', 'Employee ID', 'Role', '2FA', 'Status', 'Last Active', 'Actions'].map(h => (
                    <th key={h} className="py-3 px-4 font-jakarta text-xs font-semibold text-[#484554]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCD6E8]">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-[#F7F1FE]/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        {u.profile_image
                          ? <img src={u.profile_image} alt={u.full_name} className="w-8 h-8 rounded-full object-cover shrink-0" />
                          : <div className="w-8 h-8 rounded-full bg-[#EAE4FF] flex items-center justify-center shrink-0 font-jakarta text-xs font-bold text-[#4B3C8F]">{u.full_name?.[0]}</div>
                        }
                        <span className="font-jakarta text-sm font-semibold text-[#1C1A23]">{u.full_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#484554]">{u.email}</td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#484554] font-mono">{u.employee_id ?? '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold capitalize ${roleColors[u.role] || 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
                    </td>
                    <td className="py-3 px-4">
                      {u.two_fa_enabled ? <CheckCircle2 size={16} className="text-[#16A34A]" /> : <XCircle size={16} className="text-[#DC2626]" />}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-jakarta text-[11px] font-semibold ${u.account_status === 'active' ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEE2E2] text-[#DC2626]'}`}>{u.account_status}</span>
                    </td>
                    <td className="py-3 px-4 font-jakarta text-xs text-[#484554]">
                      {u.last_active ? new Date(u.last_active).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg bg-[#EAE4FF] text-[#4B3C8F] hover:bg-[#6D4AFE] hover:text-white transition-colors" aria-label="Edit user"><Pencil size={13} /></button>
                        <button onClick={() => handleToggleStatus(u)} className="p-1.5 rounded-lg bg-[#FEF3C7] text-[#78350F] hover:bg-[#F59E0B] hover:text-white transition-colors" aria-label="Toggle status">
                          {u.account_status === 'active' ? <UserX size={13} /> : <UserCheck size={13} />}
                        </button>
                        <button onClick={() => setDeleteTarget(u)} className="p-1.5 rounded-lg bg-[#FEE2E2] text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors" aria-label="Delete user"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="py-12 text-center font-jakarta text-sm text-[#484554]">No users found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="font-jakarta font-bold text-lg text-[#1C1A23]">{editUser ? 'Edit User' : 'Add New User'}</h2>

            {modalError && <p className="text-xs text-red-600 font-jakarta bg-red-50 px-3 py-2 rounded-lg">{modalError}</p>}

            {[['Full Name', 'full_name', 'text'], ['Email Address', 'email', 'email'], ['Employee ID', 'employee_id', 'text']].map(([label, key, type]) => (
              <label key={key} className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">{label}</span>
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  disabled={editUser && key === 'email'}
                  className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE] disabled:bg-[#F7F1FE] disabled:text-[#484554]"
                />
              </label>
            ))}

            {!editUser && (
              <label className="flex flex-col gap-1">
                <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Password</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min. 6 characters"
                  className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]"
                />
              </label>
            )}

            <label className="flex flex-col gap-1">
              <span className="font-jakarta text-xs font-semibold text-[#1C1A23]">Role</span>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="px-3 py-2 rounded-lg border border-[#DCD6E8] font-jakarta text-sm text-[#1C1A23] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]">
                <option value="developer">Developer</option>
                <option value="manager">Project Manager</option>
              </select>
            </label>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-lg border border-[#DCD6E8] font-jakarta text-sm font-semibold text-[#484554] hover:bg-[#F7F1FE] transition-colors">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg bg-[#6D4AFE] text-white font-jakarta text-sm font-semibold hover:bg-[#4B3C8F] transition-colors disabled:opacity-60">
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-[#1E1844]/40 z-50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#FEE2E2] flex items-center justify-center shrink-0">
                <Trash2 size={18} className="text-[#DC2626]" />
              </div>
              <div>
                <h2 className="font-jakarta font-bold text-base text-[#1C1A23]">Delete User</h2>
                <p className="font-jakarta text-xs text-[#484554]">This action cannot be undone.</p>
              </div>
            </div>
            <p className="font-jakarta text-sm text-[#484554]">
              Are you sure you want to permanently delete <span className="font-semibold text-[#1C1A23]">{deleteTarget.full_name}</span> ({deleteTarget.email})? This will remove their account from Supabase Auth and all profile data.
            </p>
            <div className="flex gap-3 pt-1">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 rounded-lg border border-[#DCD6E8] font-jakarta text-sm font-semibold text-[#484554] hover:bg-[#F7F1FE] transition-colors">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="flex-1 py-2.5 rounded-lg bg-[#DC2626] text-white font-jakarta text-sm font-semibold hover:bg-[#B91C1C] transition-colors disabled:opacity-60">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
