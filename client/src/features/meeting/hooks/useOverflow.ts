import { useLayoutEffect, useRef, useState } from 'react';

/** Следит, помещается ли содержимое элемента в заданную высоту. */
export function useOverflow<T extends HTMLElement>(maxHeight: number) {
  const ref = useRef<T>(null);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => setOverflowing(element.offsetHeight > maxHeight);
    measure();
    // высота меняется при изменении ширины окна, загрузке шрифта и правке задач
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [maxHeight]);

  return { ref, overflowing };
}
