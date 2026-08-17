import React, { useMemo } from 'react';
import ParkingSlot3D from './ParkingSlot3D';

/**
 * ParkingFloor3D Component
 * -----------------------------------------------------------------------------
 * Renders a full 3D parking garage floor level:
 * - Concrete slab, walls, structural pillars with level signage
 * - Painted drive aisles, directional arrows, and pedestrian paths
 * - 4 rows (A-D) of 25 slots each = 100 slots per floor
 * - Security cameras, elevator core, entry/exit gates, EV stations
 */

export default function ParkingFloor3D({
  floor,
  vehicles,
  selectedSlotId,
  highlightedSlotId,
  onSelectSlot,
  readOnly,
  position = [0, 0, 0],
}) {
  // Group slots by row (A, B, C, D)
  const rows = useMemo(() => {
    const grouped = { A: [], B: [], C: [], D: [] };
    floor.slots.forEach((s) => {
      if (grouped[s.row]) grouped[s.row].push(s);
    });
    return grouped;
  }, [floor]);

  // Layout parameters
  const slotsPerRow = 25;
  const slotSpacingX = 2.6; // Distance between slot centers
  const startX = -((slotsPerRow - 1) * slotSpacingX) / 2; // Center the 25 slots around X=0

  // Row Z position offsets relative to drive lanes:
  // Row A: top facing south
  // Row B: aisle top facing north
  // --- Central Drive Lane (Z = 0) ---
  // Row C: aisle bottom facing south
  // Row D: bottom facing north
  const ROW_Z_POSITIONS = {
    A: -11.0,
    B: -4.5,
    C: 4.5,
    D: 11.0,
  };

  const ROW_ROTATIONS = {
    A: [0, 0, 0],
    B: [0, Math.PI, 0],
    C: [0, 0, 0],
    D: [0, Math.PI, 0],
  };

  return (
    <group position={position}>
      {/* Concrete Floor Slab */}
      <mesh position={[0, -0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[70, 0.4, 30]} />
        <meshStandardMaterial color="#334155" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* Outer Concrete Perimeter Walls */}
      {/* Back Wall */}
      <mesh position={[0, 2.5, -15]}>
        <boxGeometry args={[70, 5, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Front Wall */}
      <mesh position={[0, 2.5, 15]}>
        <boxGeometry args={[70, 5, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Left Wall */}
      <mesh position={[-35, 2.5, 0]}>
        <boxGeometry args={[0.6, 5, 30.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      {/* Right Wall (with entrance/exit opening) */}
      <mesh position={[35, 2.5, -9]}>
        <boxGeometry args={[0.6, 5, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[35, 2.5, 9]}>
        <boxGeometry args={[0.6, 5, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Level Floor Label on Back Wall */}
      <mesh position={[0, 3.8, -14.6]}>
        <planeGeometry args={[14, 2.2]} />
        <meshStandardMaterial color="#0f172a" emissive="#3b82f6" emissiveIntensity={0.6} />
      </mesh>

      {/* Drive Lane Markings (Central Drive Lane Z = 0) */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[66, 4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} transparent opacity={0.6} />
      </mesh>

      {/* Lane Center Line (Dashed White Lines) */}
      {[-24, -16, -8, 0, 8, 16, 24].map((xPos, idx) => (
        <mesh key={idx} position={[xPos, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 0.2]} />
          <meshStandardMaterial color="#f8fafc" emissive="#f8fafc" emissiveIntensity={0.8} />
        </mesh>
      ))}

      {/* Structural Pillars / Columns along aisles */}
      {[-28, -14, 0, 14, 28].map((xPos, idx) => (
        <group key={idx}>
          {/* Top Row Pillar */}
          <mesh position={[xPos, 2.2, -7.8]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 4.4, 1.2]} />
            <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Pillar Band Sign */}
          <mesh position={[xPos, 3.4, -7.8]}>
            <boxGeometry args={[1.24, 0.6, 1.24]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
          </mesh>

          {/* Bottom Row Pillar */}
          <mesh position={[xPos, 2.2, 7.8]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 4.4, 1.2]} />
            <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.3} />
          </mesh>
          <mesh position={[xPos, 3.4, 7.8]}>
            <boxGeometry args={[1.24, 0.6, 1.24]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Elevator Core / Stairwell (Left Corner) */}
      <group position={[-31, 2.5, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6, 5, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
        </mesh>
        {/* Elevator Glass Doors */}
        <mesh position={[3.01, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[3, 3.6]} />
          <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={1.2} transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Entry & Exit Barrier Gates (Right side entrance/exit) */}
      <group position={[33, 0.6, 0]}>
        {/* Entry Gate Barrier Arm */}
        <mesh position={[0, 0, -2]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.15, 3.2]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.5} />
        </mesh>
        {/* Exit Gate Barrier Arm */}
        <mesh position={[0, 0, 2]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.15, 3.2]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.5} />
        </mesh>
      </group>

      {/* Parking Slots (A-D rows) */}
      {['A', 'B', 'C', 'D'].map((rowLetter) => {
        const slotList = rows[rowLetter] || [];
        const zPos = ROW_Z_POSITIONS[rowLetter];
        const rot = ROW_ROTATIONS[rowLetter];

        return (
          <group key={rowLetter}>
            {slotList.map((slot, idx) => {
              const xPos = startX + idx * slotSpacingX;
              const vehicle = slot.vehicleId ? vehicles?.[slot.vehicleId] : null;

              return (
                <ParkingSlot3D
                  key={slot.id}
                  slot={slot}
                  vehicle={vehicle}
                  position={[xPos, 0, zPos]}
                  rotation={rot}
                  isSelected={selectedSlotId === slot.id}
                  isHighlighted={highlightedSlotId === slot.id}
                  onSelect={onSelectSlot}
                  readOnly={readOnly}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
