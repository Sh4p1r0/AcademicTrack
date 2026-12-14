import { useEffect, useState } from 'react';
import { ApiError } from './services/api';

export function useAcademicList<T>(load: () => Promise<T[]>, fallback: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    load()
      .then((items) => {
        if (active) {
          setData(items);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.mensaje : fallback);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [load, fallback, revision]);

  function refresh() {
    if (error) {
      setLoading(true);
      setError(null);
    }
    setRevision((value) => value + 1);
  }

  return { data, setData, loading, error, refresh };
}
