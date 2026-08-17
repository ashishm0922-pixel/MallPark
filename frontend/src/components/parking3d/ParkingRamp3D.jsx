import React from 'react';

/**
 * ParkingRamp3D Component
 * -----------------------------------------------------------------------------
 * Renders interconnecting 3D concrete ramps between garage levels (Ground -> P1 -> P2 -> P3).
 * Includes inclined ramp slab, protective side barriers, directional yellow ground arrows,
 * and LED lighting strips.
 */

export default function ParkingRamp3D({ startLevel = 0, endLevel = 1, position = [26, 0, -12] }) {
  const rampHeight = (endLevel - startLevel) * 14;
  const rampLength = 22;
  const rampWidth = 4.5;
  const angle = Math.atan2(rampHeight, rampLength);

  return (
    <group position={position}>
      {/* Inclined Ramp Floor Slab */}
      <mesh
        position={[0, rampHeight / 2, -rampLength / 2]}
        rotation={[angle, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[rampWidth, 0.4, Math.hypot(rampLength, rampHeight)]} />
        <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Side Barrier Walls */}
      {/* Left Wall */}
      <mesh
        position={[-rampWidth / 2, rampHeight / 2 + 0.6, -rampLength / 2]}
        rotation={[angle, 0, 0]}
      >
        <boxGeometry args={[0.3, 1.2, Math.hypot(rampLength, rampHeight)]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Right Wall */}
      <mesh
        position={[rampWidth / 2, rampHeight / 2 + 0.6, -rampLength / 2]}
        rotation={[angle, 0, 0]}
      >
        <boxGeometry args={[0.3, 1.2, Math.hypot(rampLength, rampHeight)]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Glowing LED Strip along Side Wall */}
      <mesh
        position={[rampWidth / 2 - 0.1, rampHeight / 2 + 0.5, -rampLength / 2]}
        rotation={[angle, 0, 0]}
      >
        <boxGeometry args={[0.08, 0.1, Math.hypot(rampLength, rampHeight)]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
}
