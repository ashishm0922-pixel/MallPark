import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * CityEnvironment3D Component
 * -----------------------------------------------------------------------------
 * Renders a full 3D surrounding environment for the MallPark digital twin:
 * - Modern Mall main building with glass facade and illuminated roof signage
 * - Outer 3D perimeter asphalt roads with road markings and streetlamps
 * - Green landscape buffers, trees, and distant urban skyline buildings
 * - Animated background traffic (moving cars along outer road)
 */

export default function CityEnvironment3D({ environmentTime = 'day' }) {
  const bgCar1Ref = useRef();
  const bgCar2Ref = useRef();

  // Animate background traffic cars along outer roads
  useFrame((_, delta) => {
    if (bgCar1Ref.current) {
      bgCar1Ref.current.position.x += delta * 14;
      if (bgCar1Ref.current.position.x > 90) bgCar1Ref.current.position.x = -90;
    }
    if (bgCar2Ref.current) {
      bgCar2Ref.current.position.x -= delta * 18;
      if (bgCar2Ref.current.position.x < -90) bgCar2Ref.current.position.x = 90;
    }
  });

  const isNight = environmentTime === 'night';
  const isSunset = environmentTime === 'sunset';

  return (
    <group position={[0, -0.4, 0]}>
      {/* Outer Ground Asphalt Base */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} rotation={[-Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>

      {/* Main Mall Building (Behind Garage) */}
      <group position={[0, 16, -55]}>
        {/* Mall Structure Main Block */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[110, 32, 36]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.6} />
        </mesh>
        {/* Mall Glass Front Atrium */}
        <mesh position={[0, 0, 18.2]}>
          <planeGeometry args={[90, 24]} />
          <meshStandardMaterial
            color={isNight ? '#38bdf8' : isSunset ? '#fbbf24' : '#0284c7'}
            emissive={isNight ? '#0284c7' : '#000000'}
            emissiveIntensity={isNight ? 0.8 : 0}
            transparent
            opacity={0.7}
            roughness={0.1}
          />
        </mesh>
        {/* Illuminated MallPark Roof Sign */}
        <mesh position={[0, 18, 18.2]}>
          <planeGeometry args={[36, 4.5]} />
          <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={isNight ? 2.5 : 1.2} />
        </mesh>
      </group>

      {/* Outer Roads (North & South) */}
      {/* South Road */}
      <group position={[0, 0.02, 38]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[220, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        {/* Yellow Center Double Line */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[220, 0.3]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Background Animated Traffic Cars */}
      <mesh ref={bgCar1Ref} position={[-60, 0.4, 35]} castShadow>
        <boxGeometry args={[3.2, 1.2, 1.6]} />
        <meshStandardMaterial color="#dc2626" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={bgCar2Ref} position={[60, 0.4, 41]} castShadow>
        <boxGeometry args={[3.4, 1.4, 1.7]} />
        <meshStandardMaterial color="#0284c7" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Streetlamps along Outer Road */}
      {[-70, -35, 0, 35, 70].map((x, idx) => (
        <group key={idx} position={[x, 0, 31]}>
          {/* Pole */}
          <mesh position={[0, 4, 0]}>
            <cylinderGeometry args={[0.1, 0.15, 8, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Glowing Fixture Bulb */}
          <mesh position={[0, 7.8, 0.6]}>
            <sphereGeometry args={[0.3, 12, 12]} />
            <meshStandardMaterial
              color="#fbbf24"
              emissive="#fbbf24"
              emissiveIntensity={isNight ? 3.0 : isSunset ? 1.5 : 0.4}
            />
          </mesh>
          {/* Spotlight for Night */}
          {isNight && (
            <spotLight
              position={[0, 7.8, 0.6]}
              target-position={[0, 0, 7]}
              angle={0.6}
              penumbra={0.6}
              intensity={4.0}
              color="#fbbf24"
            />
          )}
        </group>
      ))}

      {/* Low-Poly Trees along Buffer */}
      {[-60, -45, -20, 20, 45, 60].map((x, idx) => (
        <group key={idx} position={[x, 0, 23]}>
          {/* Trunk */}
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.2, 0.3, 3, 6]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          {/* Foliage Cone */}
          <mesh position={[0, 4.2, 0]}>
            <coneGeometry args={[1.8, 4, 7]} />
            <meshStandardMaterial color="#059669" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Distant Skyline Buildings */}
      {[-100, -80, 80, 100].map((x, idx) => (
        <mesh key={idx} position={[x, 20, -70]} castShadow>
          <boxGeometry args={[16, 40 + (idx % 2) * 15, 18]} />
          <meshStandardMaterial
            color="#1e293b"
            roughness={0.5}
            emissive={isNight ? '#0284c7' : '#000000'}
            emissiveIntensity={isNight ? 0.2 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}
