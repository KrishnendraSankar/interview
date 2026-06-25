import { useState, useEffect, useRef } from "react";

export const useFetch = (url) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const refetch = () => {
    if (!url) return;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok)
          throw new Error(`Network response was not ok (${res.status})`);
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err);
          setLoading(false);
        }
      });
  };

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    abortRef.current = controller;

    // eslint-disable-next-line
    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok)
          throw new Error(`Network response was not ok (${res.status})`);
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err);
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
      abortRef.current = null;
    };
  }, [url]);

  // cleanup on unmount
  useEffect(() => () => abortRef.current?.abort(), []);

  return { data, loading, error, refetch };
};
