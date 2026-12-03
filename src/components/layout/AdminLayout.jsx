import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, FolderKanban, CheckSquare, UsersRound,
  BarChart3, FileSpreadsheet, History, ShieldCheck,
  LogOut, Menu, X, Bell, Search, ChevronDown, Shield
} from 'lucide-react';
import ProfilePicUpload from '../ui/ProfilePicUpload';
import logo from '../../assets/Visual Tech Orbital Logo.png';

const navItems = [
  { to: '/admin/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/users',      icon: Users,           label: 'User Management' },
  { to: '/admin/projects',   icon: FolderKanban,    label: 'Project Management' },
  { to: '/admin/tasks',      icon: CheckSquare,     label: 'Task Management' },
  { to: '/admin/team',       icon: UsersRound,      label: 'Team Management' },
  { to: '/admin/analytics',  icon: BarChart3,       label: 'Analytics' },
  { to: '/admin/reports',    icon: FileSpreadsheet, label: 'Reports' },
  { to: '/admin/activity',   icon: History,         label: 'Activity Logs' },
  { to: '/admin/settings',   icon: ShieldCheck,     label: 'Security Settings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() { logout(); navigate('/login', { replace: true }); }

  return (
    <div className="min-h-screen flex bg-[#F2EFFA] font-jakarta">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-[#1E1844]/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar — fixed, full height, no scroll bleed */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 shrink-0 bg-[#1E1844] flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>

        {/* Brand — sticky top */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 shrink-0">
          <NavLink to="/admin/dashboard" className="flex items-center gap-2.5">
            <img src={logo} alt="Visual Tech" className="w-8 h-8 rounded-lg object-contain" />
            <span className="font-jakarta font-bold text-[17px] text-white tracking-tight">Visual Tech</span>
          </NavLink>
          <button className="lg:hidden p-1.5 rounded text-white/60 hover:text-white" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        {/* Nav — scrollable middle */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1" aria-label="Admin navigation">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg font-jakarta text-[13px] font-medium transition-colors duration-120 ${
                  isActive ? 'bg-[#6D4AFE] text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={16} className="shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Profile + Logout — sticky bottom */}
        <div className="px-5 py-4 border-t border-white/10 flex flex-col gap-3 shrink-0">
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-white/10">
            <ProfilePicUpload>
              {user?.profile_image
                ? <img src={user.profile_image} alt={user.full_name} className="w-9 h-9 rounded-full object-cover border-2 border-[#6D4AFE]" />
                : <span className="w-9 h-9 rounded-full bg-[#6D4AFE]/40 flex items-center justify-center border-2 border-[#6D4AFE] text-white font-bold text-sm">{user?.full_name?.[0]}</span>
              }
            </ProfilePicUpload>
            <div className="min-w-0">
              <p className="font-jakarta text-sm font-semibold text-white truncate">{user?.full_name}</p>
              <p className="font-jakarta text-xs text-white/60 truncate">Super Admin</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/60 hover:bg-white/10 hover:text-white font-jakarta text-[13px] font-medium transition-colors w-full text-left">
            <LogOut size={16} className="shrink-0" /><span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main — offset by sidebar width on lg */}
      <div className="flex-1 min-w-0 flex flex-col lg:ml-60">
        <header className="sticky top-0 z-20 bg-[#F2EFFA] border-b border-[#DCD6E8] px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button className="lg:hidden p-2 rounded-lg bg-white border border-[#DCD6E8]" onClick={() => setSidebarOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <div className="relative flex-1 hidden sm:block">
              <Search size={14} className="text-[#484554] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input type="search" placeholder="Search users, projects, tasks..." aria-label="Admin search" className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-[#DCD6E8] font-jakarta text-xs text-[#1C1A23] placeholder:text-[#484554] focus:outline-none focus:ring-2 focus:ring-[#6D4AFE]/20 focus:border-[#6D4AFE]" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button aria-label="Notifications" className="relative p-2 rounded-full bg-white border border-[#DCD6E8] text-[#484554] hover:bg-[#EAE4FF] transition-colors">
              <Bell size={16} />
              <span aria-hidden className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#6D4AFE] text-white font-jakarta text-[10px] flex items-center justify-center">3</span>
            </button>
            <button className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white border border-[#DCD6E8] hover:bg-[#EAE4FF] transition-colors">
              {user?.profile_image
                ? <img src={user.profile_image} alt={user.full_name} className="w-8 h-8 rounded-full object-cover" />
                : <span className="w-8 h-8 rounded-full bg-[#6D4AFE]/20 flex items-center justify-center text-[#6D4AFE] font-bold text-sm">{user?.full_name?.[0]}</span>
              }
              <span className="hidden md:block font-jakarta text-xs font-semibold text-[#1C1A23]">{user?.full_name}</span>
              <ChevronDown size={14} className="text-[#484554] hidden md:block" />
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
