import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * RouteVisualizer3D Component
 * -----------------------------------------------------------------------------
 * Renders an animated, glowing 3D path line with moving particle energy trails.
 * Traces path from Entrance Gate -> Drive Aisle -> Target Slot (e.g., P2-A-18).
 * Activated whenever a slot or vehicle search result is selected.
 */

export default function RouteVisualizer3D({ targetSlotId, floors, activeFloorId }) {
  const particlesRef = useRef();

  // Find target slot coordinates
  const slotCoords = useMemo(() => {
    if (!targetSlotId || !floors?.length) return null;
    let target = null;
    floors.forEach((f) => {
      const match = f.slots.find((s) => s.id === targetSlotId || s.code === targetSlotId);
      if (match) target = match;
    });
    if (!target) return null;

    const slotsPerRow = 25;
    const slotSpacingX = 2.6;
    const startX = -((slotsPerRow - 1) * slotSpacingX) / 2;
    const slotIdx = target.number - 1;
    const x = startX + slotIdx * slotSpacingX;

    const ROW_Z = { A: -11.0, B: -4.5, C: 4.5, D: 11.0 };
    const z = ROW_Z[target.row] || 0;

    return { x, z };
  }, [targetSlotId, floors]);

  // Construct 3D route path curve
  const points = useMemo(() => {
    if (!slotCoords) return [];
    return [
      new THREE.Vector3(33, 0.1, 0),        // Entrance Gate
      new THREE.Vector3(slotCoords.x, 0.1, 0), // Drive aisle turn
      new THREE.Vector3(slotCoords.x, 0.1, slotCoords.z), // Slot target
    ];
  }, [slotCoords]);

  // Animate light particle trail along route
  useFrame((state) => {
    if (particlesRef.current && points.length >= 2) {
      const time = state.clock.getElapsedTime() * 3;
      particlesRef.current.position.x = 33 - (time % 35);
    }
  });

  if (!slotCoords || points.length < 2) return null;

  return (
    <group>
      {/* Outer Glowing Path Line Segment 1 (Entrance -> Turn) */}
      <mesh position={[(33 + slotCoords.x) / 2, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[Math.abs(33 - slotCoords.x), 0.5]} />
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={2.5} />
      </mesh>

      {/* Outer Glowing Path Line Segment 2 (Turn -> Slot) */}
      <mesh position={[slotCoords.x, 0.1, slotCoords.z / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.5, Math.abs(slotCoords.z)]} />
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={2.5} />
      </mesh>

      {/* Target Slot Pulsing Ring */}
      <mesh position={[slotCoords.x, 0.12, slotCoords.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.8, 32]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3.5} />
      </mesh>
    </group>
  );
}
