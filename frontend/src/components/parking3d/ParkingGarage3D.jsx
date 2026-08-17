import React from 'react';
import ParkingFloor3D from './ParkingFloor3D';

/**
 * ParkingGarage3D Component
 * -----------------------------------------------------------------------------
 * Manages the multi-floor garage 3D structure.
 * Supports:
 * 1. Single Floor Focus mode (active floor centered at Y=0)
 * 2. Multi-Floor Exploded View mode (Ground, P1, P2, P3 stacked vertically)
 */

export default function ParkingGarage3D({
  floors,
  activeFloorId,
  vehicles,
  selectedSlotId,
  highlightedSlotId,
  onSelectSlot,
  readOnly,
  isExplodedView = false,
  viewMode = 'realistic',
}) {
  const activeFloor = floors.find((f) => f.id === activeFloorId) || floors[0];

  return (
    <group>
      {isExplodedView ? (
        // Stacked Exploded Multi-Floor View
        floors.map((floor, idx) => {
          const yPos = idx * 14;
          const isSelectedFloor = floor.id === activeFloorId;

          return (
            <group key={floor.id} position={[0, yPos, 0]}>
              <ParkingFloor3D
                floor={floor}
                vehicles={vehicles}
                selectedSlotId={selectedSlotId}
                highlightedSlotId={highlightedSlotId}
                onSelectSlot={onSelectSlot}
                readOnly={readOnly}
              />
              {/* Vertical Structural Elevator Shaft Connecting Floors */}
              <mesh position={[-31, 7, 0]}>
                <boxGeometry args={[5.8, 14, 7.8]} />
                <meshStandardMaterial color="#0284c7" transparent opacity={0.25} wireframe={viewMode === 'blueprint'} />
              </mesh>
            </group>
          );
        })
      ) : (
        // Single Floor View
        <ParkingFloor3D
          floor={activeFloor}
          vehicles={vehicles}
          selectedSlotId={selectedSlotId}
          highlightedSlotId={highlightedSlotId}
          onSelectSlot={onSelectSlot}
          readOnly={readOnly}
        />
      )}
    </group>
  );
}
