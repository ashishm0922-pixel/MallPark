import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBox, FiCheckCircle } from 'react-icons/fi';

/**
 * LoadingScreen3D Component
 * -----------------------------------------------------------------------------
 * Commercial preloader experience for MallPark 3D Digital Twin:
 * - Animated brand logo & 3D preloader bar
 * - Sequential loading stage messages:
 *   "Initializing 3D Environment" -> "Loading Parking Garage" -> "Connecting Live Digital Twin"
 */

export default function LoadingScreen3D({ onComplete }) {
  const [stageIndex, setStageIndex] = useState(0);
  const stages = [
    'Initializing 3D Environment',
    'Loading Parking Structure & Ramps',
    'Configuring Dynamic Lighting',
    'Connecting Live Digital Twin',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((prev) => {
        if (prev < stages.length - 1) return prev + 1;
        clearInterval(interval);
        if (onComplete) setTimeout(onComplete, 400);
        return prev;
      });
    }, 450);

    return () => clearInterval(interval);
  }, [onComplete, stages.length]);

  const progressPct = Math.round(((stageIndex + 1) / stages.length) * 100);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#020617',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ffffff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ textAlign: 'center', maxWidth: '360px' }}>
        {/* Animated Brand Icon */}
        <motion.div
          animate={{ rotateY: [0, 360] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 0 30px rgba(59, 130, 246, 0.5)',
          }}
        >
          <FiBox size={32} color="#ffffff" />
        </motion.div>

        <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px', letterSpacing: '-0.5px' }}>
          MallPark 3D
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 24px' }}>
          Smart Mall Parking Digital Twin
        </p>

        {/* Progress Bar Container */}
        <div
          style={{
            width: '100%',
            height: '6px',
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '3px',
            overflow: 'hidden',
            marginBottom: '16px',
          }}
        >
          <motion.div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
              borderRadius: '3px',
            }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Stage Status Text */}
        <AnimatePresence mode="wait">
          <motion.div
            key={stageIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '12px',
              color: '#38bdf8',
              fontWeight: 500,
            }}
          >
            <FiCheckCircle size={14} />
            <span>{stages[stageIndex]}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
