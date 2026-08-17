import React, { useState } from 'react';
import { Html } from '@react-three/drei';
import Car3D from './Car3D';

/**
 * ParkingSlot3D Component
 * -----------------------------------------------------------------------------
 * Represents an individual 3D parking slot within the garage.
 * Includes painted ground lines, glowing status outline, EV charging pole,
 * parked 3D car (when occupied), hover effects, and a floating HTML info card.
 */

// Color mapping per status/type
const SLOT_COLORS = {
  available: '#10B981', // Emerald green
  occupied: '#EF4444',  // Ruby red
  reserved: '#F59E0B',  // Amber yellow
  ev: '#06B6D4',        // Electric cyan
  accessible: '#A855F7',// Purple
  cycle: '#14B8A6',     // Teal
};

export default function ParkingSlot3D({
  slot,
  vehicle,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  isSelected,
  isHighlighted,
  onSelect,
  readOnly,
}) {
  const [hovered, setHovered] = useState(false);

  // Slot dimensions in 3D units
  const width = 2.4;
  const length = 4.8;
  const isOccupied = slot.status === 'occupied';
  const isEV = slot.type === 'ev' || slot.status === 'ev';
  const isAccessible = slot.type === 'accessible' || slot.status === 'accessible';

  const baseColor = SLOT_COLORS[slot.status] || SLOT_COLORS[slot.type] || SLOT_COLORS.available;
  const glowIntensity = isSelected || isHighlighted ? 2.5 : hovered ? 1.8 : 0.8;

  // Calculate estimated fee for display in tooltip if occupied
  const durationMins = vehicle?.arrivalTime
    ? Math.max(1, Math.round((Date.now() - new Date(vehicle.arrivalTime).getTime()) / 60000))
    : 0;
  const hours = Math.ceil(durationMins / 60) || 1;
  const estFee = slot.type === 'cycle' ? 0 : 40 + Math.max(0, hours - 1) * 30;

  return (
    <group position={position} rotation={rotation}>
      {/* Slot Ground Marking Frame */}
      <mesh
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (onSelect) onSelect(slot);
        }}
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial
          color={hovered || isSelected ? baseColor : '#1e293b'}
          roughness={0.8}
          transparent
          opacity={hovered || isSelected ? 0.35 : 0.15}
        />
      </mesh>

      {/* Painted Slot Border Lines */}
      {/* Left Line */}
      <mesh position={[-width / 2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, length]} />
        <meshStandardMaterial color={baseColor} emissive={baseColor} emissiveIntensity={glowIntensity} />
      </mesh>
      {/* Right Line */}
      <mesh position={[width / 2, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, length]} />
        <meshStandardMaterial color={baseColor} emissive={baseColor} emissiveIntensity={glowIntensity} />
      </mesh>
      {/* Back Line */}
      <mesh position={[0, 0.03, -length / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, 0.1]} />
        <meshStandardMaterial color={baseColor} emissive={baseColor} emissiveIntensity={glowIntensity} />
      </mesh>

      {/* Slot Code Ground Text Indicator */}
      <mesh position={[0, 0.035, -length * 0.38]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 0.4]} />
        <meshStandardMaterial color={baseColor} emissive={baseColor} emissiveIntensity={0.6} />
      </mesh>

      {/* EV Charging Station (if EV slot) */}
      {isEV && (
        <group position={[0, 0.6, -length / 2 + 0.3]}>
          {/* Main Pole */}
          <mesh castShadow>
            <boxGeometry args={[0.3, 1.2, 0.3]} />
            <meshStandardMaterial color="#0284c7" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Screen Light */}
          <mesh position={[0, 0.3, 0.16]}>
            <planeGeometry args={[0.2, 0.25]} />
            <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={2.0} />
          </mesh>
          {/* Cable Connector */}
          <mesh position={[0.18, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.6, 8]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
          </mesh>
        </group>
      )}

      {/* Parked Vehicle (when occupied) */}
      {isOccupied && (
        <Car3D
          vehicleType={vehicle?.vehicleType || (slot.type === 'cycle' ? 'Cycle' : 'Sedan')}
          color={vehicle?.color}
          scale={slot.type === 'cycle' ? 1.2 : 0.95}
        />
      )}

      {/* Selection / Highlight Beacon Ring */}
      {(isSelected || isHighlighted) && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.4, 1.6, 32]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3.0} />
        </mesh>
      )}

      {/* Floating 3D HTML Tooltip Card on Hover or Selection */}
      {(hovered || isSelected || isHighlighted) && (
        <Html position={[0, 2.2, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.92)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${baseColor}`,
              boxShadow: `0 8px 32px rgba(0,0,0,0.6), 0 0 16px ${baseColor}44`,
              borderRadius: '12px',
              padding: '10px 14px',
              color: '#ffffff',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              minWidth: '150px',
              zIndex: 1000,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <strong style={{ fontSize: '14px', letterSpacing: '0.5px' }}>{slot.code}</strong>
              <span
                style={{
                  background: `${baseColor}25`,
                  color: baseColor,
                  border: `1px solid ${baseColor}66`,
                  borderRadius: '6px',
                  padding: '2px 6px',
                  fontSize: '10px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                }}
              >
                {slot.status}
              </span>
            </div>

            {isOccupied && vehicle ? (
              <div style={{ color: '#94a3b8', fontSize: '11px', marginTop: '4px', lineHeight: '1.4' }}>
                <div style={{ color: '#f8fafc', fontWeight: 600 }}>{vehicle.vehicleNumber}</div>
                <div>{vehicle.owner} ({vehicle.vehicleType})</div>
                <div>Duration: {durationMins} mins</div>
                <div style={{ color: '#34d399', fontWeight: 600, marginTop: '2px' }}>
                  Est. Fee: ₹{estFee}
                </div>
              </div>
            ) : (
              <div style={{ color: '#94a3b8', fontSize: '11px', marginTop: '2px' }}>
                Type: {slot.type || 'Standard'}
                {!readOnly && <div style={{ color: '#38bdf8', marginTop: '4px' }}>Click to select / assign</div>}
              </div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
