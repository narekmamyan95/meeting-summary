import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

export function useScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
}
