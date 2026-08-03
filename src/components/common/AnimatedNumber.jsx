import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

export default function AnimatedNumber({ value, decimals = 0, prefix = '', suffix = '', formatter }) {
  const animated = useAnimatedCounter(value);
  const rounded = decimals > 0 ? animated.toFixed(decimals) : Math.round(animated);
  const text = formatter ? formatter(Number(rounded)) : `${prefix}${rounded}${suffix}`;
  return <span aria-live="polite">{text}</span>;
}
