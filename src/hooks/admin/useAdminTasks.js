import { useState, useEffect, useCallback } from 'react';
import { adminTaskService } from '../../services/admin/adminTaskService';

export function useAdminTasks(filters = {}) {
  const [tasks, setTasks] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, devs, projs] = await Promise.all([
        adminTaskService.getAll(filters),
        adminTaskService.getDevelopers(),
        adminTaskService.getProjects(),
      ]);
      setTasks(data);
      setDevelopers(devs);
      setProjects(projs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.priority, filters.projectId, filters.assigneeId, filters.search, filters.overdue]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const ch = adminTaskService.subscribe(() => load());
    return () => ch.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { tasks, developers, projects, loading, error, refetch: load };
}
