import { motion } from 'framer-motion';

/**
 * GlassCard
 * -----------
 * WHAT: A reusable "glass-morphism" styled card wrapper that fades/slides
 * into view as it scrolls into the viewport, and gently lifts on hover.
 *
 * WHY: Nearly every panel in the app (stat tiles, landing sections, employee
 * lists, notifications, etc.) shares this same glass background + entrance
 * animation, so it's centralized here instead of duplicating the Framer
 * Motion config in every component.
 *
 * WHERE USED: Very widely — e.g. components/dashboard/StatTile.jsx,
 * components/dashboard/RecentActivity.jsx, components/landing/Features.jsx,
 * components/landing/LiveStats.jsx, components/landing/Testimonials.jsx,
 * components/parking/FindMyCarResult.jsx, and directly in several pages
 * (AnalyticsPage, DashboardPage, EmployeesPage, NotificationsPage,
 * SettingsPage, VehicleSearchPage, customer pages).
 *
 * PROPS:
 * - children: card content
 * - className: extra CSS classes appended after the base "glass" class
 * - hover: whether to apply the hover "lift" animation (default true)
 * - as: which underlying HTML tag/motion component to render (default 'div';
 *   e.g. pass 'section' to render a <section> instead)
 * - delay: animation delay in seconds, useful for staggering multiple cards
 * - ...rest: any other props (onClick, style, etc.) passed straight through
 */
export default function GlassCard({ children, className = '', hover = true, as = 'div', delay = 0, ...rest }) {
  // motion[as] looks up the Framer Motion-wrapped version of the requested
  // tag (motion.div, motion.section, ...); falls back to motion.div if the
  // requested tag isn't a valid key (e.g. typo or unsupported tag).
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={`glass ${className}`}
      style={{ borderRadius: 'var(--radius-lg)' }}
      // Entrance animation: starts invisible and slightly below its final
      // position, then animates to fully visible/in-place.
      initial={{ opacity: 0, y: 16 }}
      // whileInView (rather than a plain `animate`) means the animation only
      // plays once the card actually scrolls into the viewport.
      whileInView={{ opacity: 1, y: 0 }}
      // once: true -> only animate the first time it enters view (don't
      // replay on every scroll up/down). margin shrinks the trigger area so
      // the animation starts slightly before the card is fully visible.
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      // Optional subtle upward "lift" on hover, unless the caller disables it.
      whileHover={hover ? { y: -4 } : undefined}
      {...rest}
    >
      {children}
    </Comp>
  );
}
