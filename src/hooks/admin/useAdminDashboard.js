import { useState, useEffect, useCallback } from 'react';
import { adminDashboardService } from '../../services/admin/adminDashboardService';

export function useAdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [projectStatusDist, setProjectStatusDist] = useState([]);
  const [userRoleDist, setUserRoleDist] = useState([]);
  const [loginActivity, setLoginActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, activity, users, projDist, roleDist, logins] = await Promise.all([
        adminDashboardService.getStats(),
        adminDashboardService.getRecentActivity(8),
        adminDashboardService.getRecentUsers(5),
        adminDashboardService.getProjectStatusDist(),
        adminDashboardService.getUserRoleDist(),
        adminDashboardService.getLoginActivity(),
      ]);
      setStats(s);
      setRecentActivity(activity);
      setRecentUsers(users);
      setProjectStatusDist(projDist);
      setUserRoleDist(roleDist);
      setLoginActivity(logins);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { stats, recentActivity, recentUsers, projectStatusDist, userRoleDist, loginActivity, loading, error, refetch: load };
}
