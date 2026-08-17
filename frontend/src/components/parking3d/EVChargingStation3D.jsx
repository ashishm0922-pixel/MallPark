import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * EVChargingStation3D Component
 * -----------------------------------------------------------------------------
 * Renders an EV charging pole with illuminated digital display, charging cable,
 * and animated energy particles flowing towards the EV vehicle during charging.
 */

export default function EVChargingStation3D({ position = [0, 0, 0], isCharging = true }) {
  const energyParticleRef = useRef();

  useFrame((_, delta) => {
    if (energyParticleRef.current && isCharging) {
      energyParticleRef.current.position.y += delta * 1.5;
      if (energyParticleRef.current.position.y > 1.2) {
        energyParticleRef.current.position.y = 0.2;
      }
    }
  });

  return (
    <group position={position}>
      {/* Charging Hub Post */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.4, 1.2, 0.4]} />
        <meshStandardMaterial color="#0284c7" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Screen Display */}
      <mesh position={[0, 0.8, 0.21]}>
        <planeGeometry args={[0.26, 0.32]} />
        <meshStandardMaterial color="#06b6d4" emissive="#06b6d4" emissiveIntensity={2.5} />
      </mesh>

      {/* Pulsing Energy Light Ring */}
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.06, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={3.0} />
      </mesh>

      {/* Energy Flow Particle when charging */}
      {isCharging && (
        <mesh ref={energyParticleRef} position={[0, 0.4, 0.3]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={4.0} />
        </mesh>
      )}
    </group>
  );
}
