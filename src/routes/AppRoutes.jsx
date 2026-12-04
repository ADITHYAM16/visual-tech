import { Routes, Route, Navigate } from 'react-router-dom';
import { RoleBasedRoute, ProtectedRoute } from './ProtectedRoute';

// Auth
import Login from '../pages/auth/Login';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Layouts
import DeveloperLayout from '../components/layout/DeveloperLayout';
import ManagerLayout from '../components/layout/ManagerLayout';
import AdminLayout from '../components/layout/AdminLayout';

// Developer pages
import DeveloperDashboard from '../pages/developer/DeveloperDashboard';
import MyProjects from '../pages/developer/MyProjects';
import MyTasks from '../pages/developer/MyTasks';
import TaskBoard from '../pages/developer/TaskBoard';
import DevProfile from '../pages/developer/DevProfile';
import DevSettings from '../pages/developer/DevSettings';
import AIReminder from '../pages/developer/AIReminder';

// Manager pages
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import MgrProjects from '../pages/manager/MgrProjects';
import MgrTasks from '../pages/manager/MgrTasks';
import TaskAssignment from '../pages/manager/TaskAssignment';
import TeamMembers from '../pages/manager/TeamMembers';
import MgrChat from '../pages/manager/MgrChat';
import MgrAnalytics from '../pages/manager/MgrAnalytics';
import MgrReports from '../pages/manager/MgrReports';
import MgrCalendar from '../pages/manager/MgrCalendar';
import Milestones from '../pages/manager/Milestones';
import MgrActivity from '../pages/manager/MgrActivity';
import MgrProfile from '../pages/manager/MgrProfile';
import MgrSettings from '../pages/manager/MgrSettings';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import UserManagement from '../pages/admin/UserManagement';
import AdminProjects from '../pages/admin/AdminProjects';
import AdminTasks from '../pages/admin/AdminTasks';
import AdminTeam from '../pages/admin/AdminTeam';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminReports from '../pages/admin/AdminReports';
import AdminActivity from '../pages/admin/AdminActivity';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminMessages from '../pages/admin/AdminMessages';

// 404
import NotFound from '../pages/NotFound';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Developer */}
      <Route path="/developer" element={<RoleBasedRoute allowedRole="developer"><DeveloperLayout /></RoleBasedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DeveloperDashboard />} />
        <Route path="projects" element={<MyProjects />} />
        <Route path="tasks" element={<MyTasks />} />
        <Route path="board" element={<TaskBoard />} />
        <Route path="ai-reminder" element={<AIReminder />} />
        <Route path="profile" element={<DevProfile />} />
        <Route path="settings" element={<DevSettings />} />
      </Route>

      {/* Manager */}
      <Route path="/manager" element={<RoleBasedRoute allowedRole="manager"><ManagerLayout /></RoleBasedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ManagerDashboard />} />
        <Route path="projects" element={<MgrProjects />} />
        <Route path="tasks" element={<MgrTasks />} />
        <Route path="assignments" element={<TaskAssignment />} />
        <Route path="team" element={<TeamMembers />} />
        <Route path="chat" element={<MgrChat />} />
        <Route path="analytics" element={<MgrAnalytics />} />
        <Route path="reports" element={<MgrReports />} />
        <Route path="calendar" element={<MgrCalendar />} />
        <Route path="milestones" element={<Milestones />} />
        <Route path="activity" element={<MgrActivity />} />
        <Route path="profile" element={<MgrProfile />} />
        <Route path="settings" element={<MgrSettings />} />
      </Route>

      {/* Admin */}
      <Route path="/admin" element={<RoleBasedRoute allowedRole="admin"><AdminLayout /></RoleBasedRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="team" element={<AdminTeam />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
