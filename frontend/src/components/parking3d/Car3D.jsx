import React, { useMemo } from 'react';

/**
 * Car3D Component
 * -----------------------------------------------------------------------------
 * Renders procedural, highly optimized 3D low-poly vehicle models for:
 * Sedan, SUV, Hatchback, Luxury / Sports, EV, Bike, and Cycle.
 * Features body paint, glass windows, 4 wheels/rims, headlights, taillights,
 * side mirrors, and emissive details.
 */

// Color palettes for different vehicle types
const VEHICLE_COLORS = {
  Sedan: ['#3B82F6', '#1E40AF', '#64748B', '#0F172A', '#E2E8F0'],
  SUV: ['#475569', '#1E293B', '#047857', '#B45309', '#334155'],
  Hatchback: ['#EF4444', '#10B981', '#F59E0B', '#6366F1', '#EC4899'],
  Luxury: ['#0F172A', '#1E293B', '#D97706', '#475569', '#78350F'],
  EV: ['#06B6D4', '#0284C7', '#3B82F6', '#10B981', '#8B5CF6'],
  Bike: ['#DC2626', '#2563EB', '#111827', '#D97706'],
  Cycle: ['#14B8A6', '#F59E0B', '#10B981', '#6366F1'],
};

export default function Car3D({ vehicleType = 'Sedan', color, headlightsOn = true, scale = 1 }) {
  // Select color deterministically or use prop
  const bodyColor = useMemo(() => {
    if (color) return color;
    const palette = VEHICLE_COLORS[vehicleType] || VEHICLE_COLORS.Sedan;
    return palette[Math.abs(vehicleType.length * 7) % palette.length];
  }, [vehicleType, color]);

  const isEV = vehicleType === 'EV';
  const isBike = vehicleType === 'Bike';
  const isCycle = vehicleType === 'Cycle';
  const isSUV = vehicleType === 'SUV';
  const isHatch = vehicleType === 'Hatchback';

  // Standard Car (Sedan, SUV, Hatchback, Luxury, EV)
  if (!isBike && !isCycle) {
    const heightMultiplier = isSUV ? 1.25 : 1.0;
    const bodyLength = isSUV ? 3.4 : isHatch ? 2.9 : 3.2;

    return (
      <group scale={[scale, scale, scale]}>
        {/* Main Lower Chassis Body */}
        <mesh position={[0, 0.45 * heightMultiplier, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.55 * heightMultiplier, bodyLength]} />
          <meshStandardMaterial
            color={bodyColor}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>

        {/* Upper Cabin / Roof */}
        <mesh position={[0, 0.9 * heightMultiplier, isHatch ? -0.1 : -0.15]} castShadow receiveShadow>
          <boxGeometry args={[1.36, 0.5 * heightMultiplier, bodyLength * 0.52]} />
          <meshStandardMaterial
            color="#0f172a"
            metalness={0.8}
            roughness={0.2}
            transparent
            opacity={0.85}
          />
        </mesh>

        {/* Windshield highlights */}
        <mesh position={[0, 0.92 * heightMultiplier, bodyLength * 0.12]}>
          <boxGeometry args={[1.34, 0.44 * heightMultiplier, 0.05]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.9} roughness={0.1} transparent opacity={0.6} />
        </mesh>

        {/* Wheels (4) */}
        {[
          [-0.78, 0.3, bodyLength * 0.3], // Front Left
          [0.78, 0.3, bodyLength * 0.3],  // Front Right
          [-0.78, 0.3, -bodyLength * 0.3], // Rear Left
          [0.78, 0.3, -bodyLength * 0.3],  // Rear Right
        ].map((pos, idx) => (
          <group key={idx} position={pos} rotation={[0, 0, Math.PI / 2]}>
            {/* Tire */}
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Rim */}
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.02, 12]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Headlights (Front - +Z direction) */}
        <mesh position={[-0.55, 0.5 * heightMultiplier, bodyLength * 0.5 + 0.01]}>
          <boxGeometry args={[0.3, 0.14, 0.04]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={headlightsOn ? '#e0f2fe' : '#334155'}
            emissiveIntensity={headlightsOn ? 2.5 : 0.2}
          />
        </mesh>
        <mesh position={[0.55, 0.5 * heightMultiplier, bodyLength * 0.5 + 0.01]}>
          <boxGeometry args={[0.3, 0.14, 0.04]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={headlightsOn ? '#e0f2fe' : '#334155'}
            emissiveIntensity={headlightsOn ? 2.5 : 0.2}
          />
        </mesh>

        {/* Taillights (Rear - -Z direction) */}
        <mesh position={[-0.55, 0.52 * heightMultiplier, -bodyLength * 0.5 - 0.01]}>
          <boxGeometry args={[0.32, 0.12, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
        </mesh>
        <mesh position={[0.55, 0.52 * heightMultiplier, -bodyLength * 0.5 - 0.01]}>
          <boxGeometry args={[0.32, 0.12, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.8} />
        </mesh>

        {/* Side Mirrors */}
        <mesh position={[-0.82, 0.75 * heightMultiplier, bodyLength * 0.18]}>
          <boxGeometry args={[0.14, 0.1, 0.16]} />
          <meshStandardMaterial color={bodyColor} roughness={0.4} />
        </mesh>
        <mesh position={[0.82, 0.75 * heightMultiplier, bodyLength * 0.18]}>
          <boxGeometry args={[0.14, 0.1, 0.16]} />
          <meshStandardMaterial color={bodyColor} roughness={0.4} />
        </mesh>

        {/* EV Glowing Trim Strip */}
        {isEV && (
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.54, 0.05, bodyLength * 0.9]} />
            <meshStandardMaterial color="#06bdf4" emissive="#06bdf4" emissiveIntensity={1.5} />
          </mesh>
        )}
      </group>
    );
  }

  // Bike / Motorbike
  if (isBike) {
    return (
      <group scale={[scale, scale, scale]}>
        {/* Frame */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.5, 0.45, 1.8]} />
          <meshStandardMaterial color={bodyColor} metalness={0.7} roughness={0.2} />
        </mesh>

        {/* Handlebars */}
        <mesh position={[0, 0.85, 0.5]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
          <meshStandardMaterial color="#64748b" metalness={0.9} />
        </mesh>

        {/* Seat */}
        <mesh position={[0, 0.68, -0.2]}>
          <boxGeometry args={[0.38, 0.12, 0.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Wheels (2) */}
        {[-0.6, 0.6].map((z, idx) => (
          <group key={idx} position={[0, 0.35, z]} rotation={[0, 0, Math.PI / 2]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.32, 0.32, 0.1, 16]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        ))}

        {/* Single Headlight */}
        <mesh position={[0, 0.7, 0.92]}>
          <cylinderGeometry args={[0.12, 0.12, 0.05, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#ffffff" emissive="#38bdf8" emissiveIntensity={2.0} />
        </mesh>
      </group>
    );
  }

  // Bicycle (Cycle)
  return (
    <group scale={[scale, scale, scale]}>
      {/* Slim Frame */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.12, 0.35, 1.4]} />
        <meshStandardMaterial color={bodyColor} metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Wheels */}
      {[-0.5, 0.5].map((z, idx) => (
        <group key={idx} position={[0, 0.3, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <torusGeometry args={[0.28, 0.03, 8, 20]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
        </group>
      ))}
      {/* Handlebar */}
      <mesh position={[0, 0.75, 0.4]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 0.6, 8]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
    </group>
  );
}
