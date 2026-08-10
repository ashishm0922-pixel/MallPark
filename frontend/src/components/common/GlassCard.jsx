import { motion, useReducedMotion } from 'framer-motion';

/**
 * GlassCard
 * -----------
 * WHAT: A reusable Bootstrap `.card` wrapper (see the Bootstrap theme bridge
 * in styles/tokens.css for how it picks up MallPark's dark/light colors)
 * that fades/slides into view as it scrolls into the viewport. Component
 * name kept as "GlassCard" even though it no longer renders the old
 * glass-blur look, purely so every existing import site across the app
 * didn't need to be renamed for this Bootstrap pass.
 *
 * WHY: Nearly every panel in the app (stat tiles, landing sections, employee
 * lists, notifications, etc.) shares this same card + entrance animation, so
 * it's centralized here instead of duplicating the Framer Motion config in
 * every component.
 *
 * DESIGN NOTE (UX/UI audit, see frontend/docs/UX_UI_AUDIT.md §1.2): the
 * hover "lift" used to default to ON for every card, including static,
 * non-clickable data-display tiles (a stat tile you can't click would still
 * lift like a button). It now defaults to OFF — pass `hover` explicitly only
 * on cards that are genuinely interactive, or where a subtle invitation to
 * explore is intentional (e.g. the landing page's marketing cards). This
 * also now respects `prefers-reduced-motion` (via Framer Motion's own
 * `useReducedMotion` hook) — entrance/hover motion is skipped entirely for
 * anyone with that OS setting on, matching the accommodation
 * styles/base.css already gives plain CSS transitions.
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
 * - hover: whether to apply the hover "lift" animation (default false — see
 *   DESIGN NOTE above)
 * - as: which underlying HTML tag/motion component to render (default 'div';
 *   e.g. pass 'section' to render a <section> instead)
 * - delay: animation delay in seconds, useful for staggering multiple cards
 * - ...rest: any other props (onClick, style, etc.) passed straight through
 */
export default function GlassCard({ children, className = '', hover = false, as = 'div', delay = 0, ...rest }) {
  // motion[as] looks up the Framer Motion-wrapped version of the requested
  // tag (motion.div, motion.section, ...); falls back to motion.div if the
  // requested tag isn't a valid key (e.g. typo or unsupported tag).
  const Comp = motion[as] || motion.div;
  const prefersReducedMotion = useReducedMotion();

  return (
    <Comp
      // Bootstrap's own .card class (background/border/radius come from the
      // theme bridge's --bs-secondary-bg / --bs-border-color overrides) plus
      // a soft shadow instead of a hard border. No padding utility here on
      // purpose — every call site already has its own padding rule (e.g.
      // .employee-card, .live-stat-card) tuned for its specific layout, so
      // adding a default here would double it up.
      className={`card shadow-sm border-0 ${className}`}
      style={{ borderRadius: 'var(--radius-lg)' }}
      // Entrance animation: starts invisible and slightly below its final
      // position, then animates to fully visible/in-place. Skipped entirely
      // when the user prefers reduced motion — renders in its final state
      // immediately instead of animating there.
      initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
      // whileInView (rather than a plain `animate`) means the animation only
      // plays once the card actually scrolls into the viewport.
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      // once: true -> only animate the first time it enters view (don't
      // replay on every scroll up/down). margin shrinks the trigger area so
      // the animation starts slightly before the card is fully visible.
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      // Optional subtle upward "lift" on hover — opt-in (see DESIGN NOTE),
      // and skipped when reduced motion is preferred.
      whileHover={hover && !prefersReducedMotion ? { y: -4 } : undefined}
      {...rest}
    >
      {children}
    </Comp>
  );
}
