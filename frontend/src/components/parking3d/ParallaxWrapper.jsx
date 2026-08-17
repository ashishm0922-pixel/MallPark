import React, { useState } from 'react';

/**
 * ParallaxWrapper Component
 * -----------------------------------------------------------------------------
 * Wraps UI elements with a subtle, luxurious mouse-tracking 3D tilt and depth
 * parallax effect (Apple / Tesla design style).
 */

export default function ParallaxWrapper({ children, style = {}, className = '' }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      rx: (-y / rect.height) * 12, // Tilt X axis
      ry: (x / rect.width) * 12,  // Tilt Y axis
    });
  }

  function handleMouseLeave() {
    setTilt({ rx: 0, ry: 0 });
  }

  return (
    <div
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 0.15s ease-out',
        transformStyle: 'preserve-3d',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
