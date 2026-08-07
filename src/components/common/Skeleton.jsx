/**
 * Skeleton.jsx
 * --------------
 * WHAT: A set of "loading placeholder" building blocks — a shimmering gray
 * bar (SkeletonLine), a card-shaped stack of bars mimicking a stat card
 * (SkeletonCard), and a responsive grid of several SkeletonCards
 * (SkeletonGrid) — used to show where content will appear while real data
 * is still loading.
 *
 * WHY: Since this app has no real backend/network latency, these skeleton
 * components exist as reusable loading-state building blocks for any future
 * async data fetching, keeping a consistent "shimmer" placeholder look
 * across the app rather than a blank screen or spinner.
 *
 * WHERE USED: Not currently imported by any page/component in this codebase
 * (confirmed via a project-wide search) — these are exported as ready-to-use
 * pieces for whenever a loading state is needed.
 */

/** A single shimmering placeholder bar, standing in for a line of text. */
export function SkeletonLine({ width = '100%', height = 14, style }) {
  return <div className="skeleton" style={{ width, height, borderRadius: 6, ...style }} />;
}

/** A card-shaped placeholder made of three stacked SkeletonLines, mimicking the shape of a stat tile (label + big number + subtext). */
export function SkeletonCard({ height = 110 }) {
  return (
    <div className="surface-card" style={{ padding: 20, height }}>
      <SkeletonLine width="40%" height={12} style={{ marginBottom: 14 }} />
      <SkeletonLine width="60%" height={26} style={{ marginBottom: 10 }} />
      <SkeletonLine width="30%" height={10} />
    </div>
  );
}

/** A responsive grid of `count` SkeletonCards, for placeholder-loading a whole dashboard grid at once. */
export function SkeletonGrid({ count = 8 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
      {/* Array.from({length: count}) creates `count` placeholder slots since
          there's no real data array to map over yet. */}
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
