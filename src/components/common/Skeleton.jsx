export function SkeletonLine({ width = '100%', height = 14, style }) {
  return <div className="skeleton" style={{ width, height, borderRadius: 6, ...style }} />;
}

export function SkeletonCard({ height = 110 }) {
  return (
    <div className="surface-card" style={{ padding: 20, height }}>
      <SkeletonLine width="40%" height={12} style={{ marginBottom: 14 }} />
      <SkeletonLine width="60%" height={26} style={{ marginBottom: 10 }} />
      <SkeletonLine width="30%" height={10} />
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
