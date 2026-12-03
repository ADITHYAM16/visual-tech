import { useState, useEffect, useCallback } from 'react';
import { adminAnalyticsService } from '../../services/admin/adminAnalyticsService';

export function useAdminAnalytics() {
  const [summary, setSummary] = useState(null);
  const [taskDist, setTaskDist] = useState([]);
  const [projectDist, setProjectDist] = useState([]);
  const [roleDist, setRoleDist] = useState([]);
  const [devProductivity, setDevProductivity] = useState([]);
  const [projectProgress, setProjectProgress] = useState([]);
  const [monthlyActivity, setMonthlyActivity] = useState([]);
  const [teamWorkload, setTeamWorkload] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sum, td, pd, rd, dp, pp, ma, tw] = await Promise.all([
        adminAnalyticsService.getSummary(),
        adminAnalyticsService.getTaskStatusDist(),
        adminAnalyticsService.getProjectStatusDist(),
        adminAnalyticsService.getUserRoleDist(),
        adminAnalyticsService.getDeveloperProductivity(),
        adminAnalyticsService.getProjectProgress(),
        adminAnalyticsService.getMonthlyActivity(),
        adminAnalyticsService.getTeamWorkload(),
      ]);
      setSummary(sum);
      setTaskDist(td);
      setProjectDist(pd);
      setRoleDist(rd);
      setDevProductivity(dp);
      setProjectProgress(pp);
      setMonthlyActivity(ma);
      setTeamWorkload(tw);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { summary, taskDist, projectDist, roleDist, devProductivity, projectProgress, monthlyActivity, teamWorkload, loading, error, refetch: load };
}
