import React from 'react';
import { FiSun, FiLayers, FiMoon } from 'react-icons/fi';

/**
 * ViewModeSwitch Component
 * -----------------------------------------------------------------------------
 * UI floating pill component for switching between 3D visual styles:
 * 1. Realistic (Concrete, realistic lights & shadows)
 * 2. Blueprint (Cyber-architectural vector layout)
 * 3. Night (Dark atmosphere with intense vehicle headlights & overhead LED spotlights)
 */

export default function ViewModeSwitch({ viewMode, onChangeViewMode }) {
  const modes = [
    { id: 'realistic', label: 'Realistic', icon: FiSun },
    { id: 'blueprint', label: 'Blueprint', icon: FiLayers },
    { id: 'night', label: 'Night', icon: FiMoon },
  ];

  return (
    <div
      className="view-mode-switch"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: 'rgba(15, 23, 42, 0.82)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '24px',
        padding: '3px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      }}
    >
      {modes.map((m) => {
        const Icon = m.icon;
        const active = viewMode === m.id;

        return (
          <button
            key={m.id}
            onClick={() => onChangeViewMode(m.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: active ? 600 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: active ? 'var(--primary, #3b82f6)' : 'transparent',
              color: active ? '#ffffff' : '#94a3b8',
            }}
          >
            <Icon size={14} />
            <span>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
