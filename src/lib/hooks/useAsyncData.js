import { useEffect, useState } from "react";

// Generic data hook simulating async loading from a service layer.
// In future sprints these will call real Base44 entity SDK / backend functions.
// The loading/error/empty contract is preserved so pages already handle all states.
export function useAsyncData(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (e) {
      setError(e);
    } finally {
      // simulate latency for realistic skeleton states
      setTimeout(() => setIsLoading(false), 350);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, isLoading, error, retry: load };
}

// Simulated network failure hook for demonstrating error states (unused by default).
export function useStableData(value) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setData(value);
      setIsLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, []);
  return { data, isLoading };
}