import { createContext, useContext, useEffect, useState } from 'react';
import { TOP_BAR_HEIGHT } from '../theme/tokens';

const EMPTY = { title: '', scrolledOut: false };
const ChromeState = createContext(EMPTY);
const ChromeActions = createContext(() => {});

export function PageChromeProvider({ children }) {
  const [chrome, setChrome] = useState(EMPTY);
  return (
    <ChromeActions.Provider value={setChrome}>
      <ChromeState.Provider value={chrome}>{children}</ChromeState.Provider>
    </ChromeActions.Provider>
  );
}

export const usePageChrome = () => useContext(ChromeState);

export function useCollapsingTitle(title, ref) {
  const setChrome = useContext(ChromeActions);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setChrome({ title, scrolledOut: !entry.isIntersecting && entry.boundingClientRect.top < TOP_BAR_HEIGHT }),
      { rootMargin: `-${TOP_BAR_HEIGHT}px 0px 0px 0px` },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      setChrome(EMPTY);
    };
  }, [title, ref, setChrome]);
}
