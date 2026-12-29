import { useLayoutEffect, useRef, useState } from 'react';

export function useOverflow<T extends HTMLElement>(maxHeight: number) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => setHeight(element.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, height, overflowing: height > maxHeight };
}
