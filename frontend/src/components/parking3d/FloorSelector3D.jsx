import React from 'react';
import { FiLayers } from 'react-icons/fi';

/**
 * FloorSelector3D Component
 * -----------------------------------------------------------------------------
 * Floating UI control panel overlay positioned on top of the 3D canvas.
 * Allows switching active floor tabs (Ground, P1, P2, P3), toggling multi-floor
 * exploded 3D building view, and showing live floor availability counters.
 */

export default function FloorSelector3D({
  floors,
  activeFloorId,
  onChangeFloor,
  isExplodedView,
  onToggleExplodedView,
}) {
  const activeFloor = floors.find((f) => f.id === activeFloorId) || floors[0];

  const availableCount = activeFloor.slots.filter((s) => s.status === 'available').length;
  const occupiedCount = activeFloor.slots.filter((s) => s.status === 'occupied').length;
  const reservedCount = activeFloor.slots.filter((s) => s.status === 'reserved').length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        pointerEvents: 'auto',
      }}
    >
      {/* Floor Buttons Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '16px',
          padding: '4px 6px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        {floors.map((floor) => {
          const active = !isExplodedView && activeFloorId === floor.id;
          return (
            <button
              key={floor.id}
              onClick={() => onChangeFloor(floor.id)}
              style={{
                border: 'none',
                borderRadius: '12px',
                padding: '6px 14px',
                fontSize: '13px',
                fontWeight: active ? 700 : 500,
                background: active ? 'var(--primary, #3b82f6)' : 'transparent',
                color: active ? '#ffffff' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {floor.short || floor.label}
            </button>
          );
        })}

        {/* Multi-Floor Exploded View Toggle */}
        <button
          onClick={onToggleExplodedView}
          title="Toggle Exploded Multi-Floor 3D View"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            border: 'none',
            borderRadius: '12px',
            padding: '6px 12px',
            fontSize: '12px',
            fontWeight: isExplodedView ? 700 : 500,
            background: isExplodedView ? 'var(--purple, #a855f7)' : 'rgba(255,255,255,0.06)',
            color: isExplodedView ? '#ffffff' : '#94a3b8',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            marginLeft: '4px',
          }}
        >
          <FiLayers size={14} />
          <span>All Floors</span>
        </button>
      </div>

      {/* Live Availability Statistics Badge */}
      {!isExplodedView && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '6px 14px',
            fontSize: '12px',
            color: '#94a3b8',
            width: 'fit-content',
          }}
        >
          <span><strong style={{ color: '#10b981' }}>{availableCount}</strong> available</span>
          <span><strong style={{ color: '#ef4444' }}>{occupiedCount}</strong> occupied</span>
          <span><strong style={{ color: '#f59e0b' }}>{reservedCount}</strong> reserved</span>
        </div>
      )}
    </div>
  );
}
