import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Следит за высотой содержимого: помещается ли оно в maxHeight
 * и до какой высоты раскрывать блок, чтобы анимация шла в пикселях.
 */
export function useOverflow<T extends HTMLElement>(maxHeight: number) {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => setHeight(element.offsetHeight);
    measure();
    // высота меняется при изменении ширины окна, загрузке шрифта и правке задач
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, height, overflowing: height > maxHeight };
}
