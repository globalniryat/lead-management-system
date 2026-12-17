import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorInfo } from '../api/errors';

export default function useFetch(request, deps = []) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);
  const requestRef = useRef(request);
  const key = JSON.stringify([deps, version]);

  useEffect(() => {
    requestRef.current = request;
  });

  useEffect(() => {
    let active = true;
    requestRef
      .current()
      .then((response) => active && setResult({ key, data: response.data, meta: response.meta ?? null }))
      .catch((error) => active && setResult({ key, error: getErrorInfo(error).message }));
    return () => {
      active = false;
    };
  }, [key]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const loading = result?.key !== key;

  return {
    data: result?.data ?? null,
    meta: result?.meta ?? null,
    error: loading ? null : (result.error ?? null),
    loading,
    reload,
  };
}
