import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

/**
 * AnimatedNumber
 * ----------------
 * WHAT: A drop-in `<span>` replacement for displaying a number that smoothly
 * "counts up/down" to a new value instead of snapping to it instantly. Under
 * the hood it just wires the `useAnimatedCounter` hook to some display
 * formatting (decimals, prefix/suffix, or a fully custom formatter).
 *
 * WHY: The live simulation engine constantly changes stats (occupancy counts,
 * revenue, etc.), so animating the digits makes the dashboard feel "alive"
 * rather than flickering with instant jumps.
 *
 * WHERE USED: components/dashboard/StatTile.jsx, components/landing/Hero.jsx,
 * components/landing/LiveStats.jsx, and pages/customer/AvailabilityChargesPage.jsx
 * — anywhere a stat number needs to animate when its underlying value changes.
 *
 * PROPS:
 * - value: the target numeric value to animate toward
 * - decimals: how many decimal places to show (0 = whole number)
 * - prefix/suffix: strings to prepend/append (e.g. "₹", "%") when no custom formatter is given
 * - formatter: optional function to fully control how the rounded number is displayed
 */
export default function AnimatedNumber({ value, decimals = 0, prefix = '', suffix = '', formatter }) {
  // Get the current (possibly mid-animation) value from the shared hook.
  const animated = useAnimatedCounter(value);
  // Round to the requested decimal precision, or to a whole number by default.
  const rounded = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated);
  // Prefer a fully custom formatter if the caller supplied one; otherwise
  // fall back to simple prefix/suffix string concatenation.
  const text = formatter ? formatter(Number(rounded)) : `${prefix}${rounded}${suffix}`;
  // aria-live="polite" tells screen readers to announce updates without
  // interrupting whatever the user is currently doing.
  return <span aria-live="polite">{text}</span>;
}
