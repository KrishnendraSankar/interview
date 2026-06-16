import { useState, useEffect, useCallback, useRef } from "react";

export const useFetch = (url) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const doFetch = useCallback(
    async (signal) => {
      if (!url) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(url, { signal });
        if (!res.ok)
          throw new Error(`Network response was not ok (${res.status})`);
        const json = await res.json();
        setData(json);
        setLoading(false);
        return json;
      } catch (err) {
        if (err.name === "AbortError") return; // aborted — ignore
        setError(err);
        setLoading(false);
        throw err;
      }
    },
    [url],
  );

  const refetch = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    return doFetch(controller.signal);
  }, [doFetch]);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    abortRef.current = controller;
    doFetch(controller.signal);
    return () => {
      controller.abort();
      abortRef.current = null;
    };
  }, [url, doFetch]);

  // cleanup on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  return { data, loading, error, refetch };
};
