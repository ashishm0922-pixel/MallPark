import { useEffect, useRef, useState } from 'react';

/**
 * Animates numeric value changes with an eased tween instead of hard-cutting
 * to the new number — used across stat tiles for that "alive dashboard" feel.
 */
export function useAnimatedCounter(target, duration = 700) {
  const [display, setDisplay] = useState(target);
  const frameRef = useRef();
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    if (from === to) return undefined;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - (1 - progress) ** 3; // ease-out cubic
      const value = from + (to - from) * eased;
      setDisplay(value);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return display;
}
