import { useState, useEffect, useCallback } from 'react';
import { adminProjectService } from '../../services/admin/adminProjectService';

export function useAdminProjects(filters = {}) {
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, mgrs] = await Promise.all([
        adminProjectService.getAll(filters),
        adminProjectService.getManagers(),
      ]);
      setProjects(data);
      setManagers(mgrs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.managerId, filters.search]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const ch = adminProjectService.subscribe(() => load());
    return () => ch.unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { projects, managers, loading, error, refetch: load };
}
