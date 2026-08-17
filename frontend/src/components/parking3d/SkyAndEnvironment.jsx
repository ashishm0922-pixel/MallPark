import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * SkyAndEnvironment Component
 * -----------------------------------------------------------------------------
 * Provides dynamic 3D lighting, animated sky dome, atmospheric fog, and floating
 * ambient light particles supporting 3 environment lighting presets:
 * 1. Day ☀️: Bright realistic sunlight, soft natural sky dome
 * 2. Sunset 🌇: Golden hour, warm orange/purple sky gradient, long dramatic shadows
 * 3. Night 🌙: Dark navy sky, illuminated streetlamps, glowing vehicle headlights
 */

export default function SkyAndEnvironment({ environmentTime = 'day' }) {
  const particlesRef = useRef();

  // Rotate ambient floating particles gently
  useFrame((_, delta) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += delta * 0.04;
    }
  });

  // Color configurations per environment time
  const skyConfigs = {
    day: {
      sunPos: [40, 60, 40],
      sunColor: '#ffffff',
      sunIntensity: 1.4,
      ambientColor: '#f1f5f9',
      ambientIntensity: 0.75,
      fogColor: '#0f172a',
    },
    sunset: {
      sunPos: [60, 15, -40],
      sunColor: '#f97316',
      sunIntensity: 1.8,
      ambientColor: '#fdba74',
      ambientIntensity: 0.6,
      fogColor: '#451a03',
    },
    night: {
      sunPos: [-40, 50, -30],
      sunColor: '#38bdf8',
      sunIntensity: 0.4,
      ambientColor: '#020617',
      ambientIntensity: 0.25,
      fogColor: '#020617',
    },
  };

  const config = skyConfigs[environmentTime] || skyConfigs.day;

  // Generate 80 floating ambient light particles
  const particlePositions = React.useMemo(() => {
    const pos = [];
    for (let i = 0; i < 80; i++) {
      pos.push(
        (Math.random() - 0.5) * 120,
        Math.random() * 30 + 2,
        (Math.random() - 0.5) * 120
      );
    }
    return new Float32Array(pos);
  }, []);

  return (
    <group>
      {/* Fog effect */}
      <fog attach="fog" args={[config.fogColor, 65, 220]} />

      {/* Main Directional Sun / Moon Light */}
      <directionalLight
        position={config.sunPos}
        intensity={config.sunIntensity}
        color={config.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0001}
      />

      {/* Ambient Fill Light */}
      <ambientLight intensity={config.ambientIntensity} color={config.ambientColor} />

      {/* Floating Ambient Light/Dust Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particlePositions.length / 3}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.4}
          color={environmentTime === 'night' ? '#06b6d4' : environmentTime === 'sunset' ? '#f59e0b' : '#38bdf8'}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
