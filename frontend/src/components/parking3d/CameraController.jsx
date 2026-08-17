import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

/**
 * CameraController Component
 * -----------------------------------------------------------------------------
 * Provides smooth, animated 3D camera navigation and orbit controls:
 * - Smoothly interpolates camera position & target when changing floors
 * - Smoothly flies & focuses camera when selecting or deep-linking to a slot (e.g., P2-A-18)
 * - Supports resetting camera view and orbiting around the parking structure
 */

export default function CameraController({
  activeFloorId,
  selectedSlotId,
  highlightedSlotId,
  floors,
  viewMode = 'realistic',
  isExplodedView = false,
}) {
  const { camera } = useThree();
  const controlsRef = useRef();

  // Target vectors for lerping (smooth interpolation)
  const targetCamPos = useRef(new THREE.Vector3(0, 32, 42));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  // Determine active floor level index (0 = Ground, 1 = P1, 2 = P2, 3 = P3)
  const activeFloorIndex = floors.findIndex((f) => f.id === activeFloorId) ?? 0;

  // Update camera targets whenever active floor or selected/highlighted slot changes
  useEffect(() => {
    const targetSlotCode = highlightedSlotId || selectedSlotId;

    if (targetSlotCode && floors.length > 0) {
      // Find which floor and slot matches targetSlotCode
      let foundSlot = null;
      let foundFloorIndex = activeFloorIndex;

      floors.forEach((fl, fIdx) => {
        const match = fl.slots.find((s) => s.id === targetSlotCode || s.code === targetSlotCode);
        if (match) {
          foundSlot = match;
          foundFloorIndex = fIdx;
        }
      });

      if (foundSlot) {
        // Calculate slot position in 3D world coordinates
        const slotsPerRow = 25;
        const slotSpacingX = 2.6;
        const startX = -((slotsPerRow - 1) * slotSpacingX) / 2;
        const slotIdx = foundSlot.number - 1;
        const slotX = startX + slotIdx * slotSpacingX;

        const ROW_Z_POSITIONS = { A: -11.0, B: -4.5, C: 4.5, D: 11.0 };
        const slotZ = ROW_Z_POSITIONS[foundSlot.row] || 0;
        const floorY = isExplodedView ? foundFloorIndex * 14 : 0;

        // Position camera right above and behind the slot
        targetLookAt.current.set(slotX, floorY, slotZ);
        targetCamPos.current.set(slotX, floorY + 12, slotZ + 18);
        return;
      }
    }

    // Default floor camera view
    if (isExplodedView) {
      targetLookAt.current.set(0, 20, 0);
      targetCamPos.current.set(0, 65, 80);
    } else {
      const yOffset = 0;
      targetLookAt.current.set(0, yOffset, 0);
      targetCamPos.current.set(0, yOffset + 32, yOffset + 42);
    }
  }, [activeFloorId, activeFloorIndex, selectedSlotId, highlightedSlotId, floors, isExplodedView]);

  // Lerp camera position and controls target on every frame for butter-smooth motion
  useFrame((_, delta) => {
    const lerpFactor = Math.min(1, delta * 4.5);

    camera.position.lerp(targetCamPos.current, lerpFactor);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLookAt.current, lerpFactor);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={6}
      maxDistance={120}
      maxPolarAngle={Math.PI / 2 - 0.05} // Keep camera above floor level
      makeDefault
    />
  );
}
