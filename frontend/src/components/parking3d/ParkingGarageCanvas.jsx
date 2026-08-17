import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import ParkingGarage3D from './ParkingGarage3D';
import CityEnvironment3D from './CityEnvironment3D';
import SkyAndEnvironment from './SkyAndEnvironment';
import RouteVisualizer3D from './RouteVisualizer3D';
import ParkingRamp3D from './ParkingRamp3D';
import CameraController from './CameraController';
import ViewModeSwitch from './ViewModeSwitch';
import FloorSelector3D from './FloorSelector3D';
import ParkingLegend from '../parking/ParkingLegend';
import { FiSun, FiSunrise, FiMoon, FiRotateCcw } from 'react-icons/fi';

/**
 * ParkingGarageCanvas Component
 * -----------------------------------------------------------------------------
 * Top-level Three.js Canvas container for the 3D Mall Parking Digital Twin.
 * Integrates:
 * - 3D City Environment & Mall architecture
 * - Dynamic Day, Sunset, Night atmospheric sky lighting
 * - 3D Ramps & Route Path Navigation Visualizer
 * - Multi-floor garage structure & smooth camera navigation
 */

export default function ParkingGarageCanvas({
  floors,
  activeFloorId,
  onChangeFloor,
  vehicles,
  selectedSlotId,
  highlightedSlotId,
  onSelectSlot,
  readOnly = false,
}) {
  const [viewMode, setViewMode] = useState('realistic'); // 'realistic' | 'blueprint' | 'night'
  const [environmentTime, setEnvironmentTime] = useState('day'); // 'day' | 'sunset' | 'night'
  const [isExplodedView, setIsExplodedView] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);

  const envTimes = [
    { id: 'day', label: 'Day', icon: FiSun },
    { id: 'sunset', label: 'Sunset', icon: FiSunrise },
    { id: 'night', label: 'Night', icon: FiMoon },
  ];

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '640px',
        borderRadius: '20px',
        overflow: 'hidden',
        background: environmentTime === 'night' ? '#020617' : environmentTime === 'sunset' ? '#1c1917' : '#0f172a',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
      }}
    >
      {/* Top Floating Controls Bar */}
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          right: '16px',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        {/* Left: Floor Selector overlay */}
        <FloorSelector3D
          floors={floors}
          activeFloorId={activeFloorId}
          onChangeFloor={onChangeFloor}
          isExplodedView={isExplodedView}
          onToggleExplodedView={() => setIsExplodedView((prev) => !prev)}
        />

        {/* Right: Environment Time Switcher + View Mode Switcher + Camera Reset */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto', flexWrap: 'wrap' }}>
          {/* Day / Sunset / Night Toggle */}
          <div
            style={{
              display: 'inline-flex',
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '24px',
              padding: '3px',
            }}
          >
            {envTimes.map((t) => {
              const Icon = t.icon;
              const active = environmentTime === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setEnvironmentTime(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '5px 12px',
                    fontSize: '11px',
                    fontWeight: active ? 700 : 500,
                    background: active ? 'var(--primary, #3b82f6)' : 'transparent',
                    color: active ? '#ffffff' : '#94a3b8',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Icon size={13} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <ViewModeSwitch viewMode={viewMode} onChangeViewMode={setViewMode} />

          {/* Reset Camera Button */}
          <button
            onClick={() => setCameraResetKey((k) => k + 1)}
            title="Reset Camera View"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#94a3b8',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}
          >
            <FiRotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Bottom Floating Legend Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          zIndex: 10,
          background: 'rgba(15, 23, 42, 0.82)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '8px 14px',
          pointerEvents: 'auto',
        }}
      >
        <ParkingLegend />
      </div>

      {/* R3F 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 32, 42], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
      >
        <Suspense fallback={null}>
          {/* Dynamic Day / Sunset / Night Lighting & Particles */}
          <SkyAndEnvironment environmentTime={environmentTime} />

          {/* Surrounding 3D City & Mall Environment */}
          <CityEnvironment3D environmentTime={environmentTime} />

          {/* 3D Inter-Floor Ramps */}
          <ParkingRamp3D startLevel={0} endLevel={1} position={[28, 0, -10]} />
          <ParkingRamp3D startLevel={1} endLevel={2} position={[28, 14, -10]} />

          {/* Animated Route Visualizer Path (Traces path to searched/selected slot) */}
          <RouteVisualizer3D
            targetSlotId={highlightedSlotId || selectedSlotId}
            floors={floors}
            activeFloorId={activeFloorId}
          />

          {/* Camera Smooth Controller */}
          <CameraController
            key={cameraResetKey}
            activeFloorId={activeFloorId}
            selectedSlotId={selectedSlotId}
            highlightedSlotId={highlightedSlotId}
            floors={floors}
            viewMode={viewMode}
            isExplodedView={isExplodedView}
          />

          {/* Main 3D Garage Scene */}
          <ParkingGarage3D
            floors={floors}
            activeFloorId={activeFloorId}
            vehicles={vehicles}
            selectedSlotId={selectedSlotId}
            highlightedSlotId={highlightedSlotId}
            onSelectSlot={onSelectSlot}
            readOnly={readOnly}
            isExplodedView={isExplodedView}
            viewMode={viewMode}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
