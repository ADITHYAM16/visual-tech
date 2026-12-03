import { useState, useEffect, useCallback } from 'react';

/**
 * Generic hook for Supabase data fetching.
 * @param {Function} fetcher - async function that returns data
 * @param {Function|null} subscriber - optional function(callback) => channel, for realtime
 * @param {Array} deps - extra dependencies that trigger a refetch
 */
export function useSupabase(fetcher, subscriber = null, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err.message ?? 'An error occurred.');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    fetch();
  }, [fetch]);

  useEffect(() => {
    if (!subscriber) return;
    const channel = subscriber(() => fetch());
    return () => { channel.unsubscribe(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading, error, refetch: fetch };
}
