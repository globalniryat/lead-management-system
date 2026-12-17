import { useEffect, useMemo, useRef } from 'react';
import { SEARCH_DEBOUNCE_MS } from '../utils/constants';

export default function useDebouncedCallback(callback, delay = SEARCH_DEBOUNCE_MS) {
  const timer = useRef(null);
  const latest = useRef(callback);

  useEffect(() => {
    latest.current = callback;
  });

  useEffect(() => () => clearTimeout(timer.current), []);

  return useMemo(() => {
    const debounced = (...args) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => latest.current(...args), delay);
    };
    debounced.cancel = () => clearTimeout(timer.current);
    return debounced;
  }, [delay]);
}
