// ============================================================================
// hooks/useAnimatedCounter.js
// ----------------------------------------------------------------------------
// A custom React hook that smoothly animates a displayed number toward a
// new target value, instead of the UI jumping instantly. Exists purely for
// visual polish: since the live simulation engine (SimulationContext)
// constantly changes stats like occupancy counts, this makes those changes
// feel like a "live dashboard" rather than a flickering number.
//
// WHERE IT'S USED: components/common/AnimatedNumber.jsx wraps this hook to
// provide a drop-in animated `<AnimatedNumber value={...} />` component,
// which in turn is used by stat tiles across the dashboard/analytics pages.
// ============================================================================

import { useEffect, useRef, useState } from 'react';

/**
 * Animates numeric value changes with an eased tween instead of hard-cutting
 * to the new number — used across stat tiles for that "alive dashboard" feel.
 *
 * @param {number} target   The value we want to end up displaying.
 * @param {number} duration How long the animation should take, in ms.
 * @returns {number} The current (possibly mid-animation) value to render.
 */
export function useAnimatedCounter(target, duration = 700) {
  // `display` is the value actually rendered — it moves gradually from the
  // previous target to the new one every time `target` changes.
  const [display, setDisplay] = useState(target);
  // Holds the requestAnimationFrame id so we can cancel an in-flight
  // animation (e.g. if `target` changes again before the previous tween
  // finishes, or on unmount).
  const frameRef = useRef();
  // Remembers where the animation should start FROM. Using a ref (not
  // state) means updating it doesn't trigger a re-render by itself.
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    // Nothing changed — skip animating and don't schedule any frames.
    if (from === to) return undefined;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      // progress goes from 0 -> 1 over `duration` milliseconds, clamped so
      // it never overshoots 1 even if a frame fires late.
      const progress = Math.min(1, elapsed / duration);
      // Ease-out cubic: starts fast, decelerates into the target value,
      // which reads as more natural than a linear count-up.
      const eased = 1 - (1 - progress) ** 3; // ease-out cubic
      const value = from + (to - from) * eased;
      setDisplay(value);
      if (progress < 1) {
        // Not done yet — schedule another frame.
        frameRef.current = requestAnimationFrame(tick);
      } else {
        // Animation finished; remember the final value as the new "from"
        // point for the next time `target` changes.
        fromRef.current = to;
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    // Cleanup: if `target`/`duration` change again or the component
    // unmounts mid-animation, cancel the pending frame so we don't keep
    // animating toward a stale target.
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return display;
}
