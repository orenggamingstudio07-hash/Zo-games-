import React from 'react';
import { motion } from 'framer-motion';

const PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  color: ['#FFD32A', '#FF45C7', '#00C8FF', '#55E66A', '#FF8A24'][i % 5],
  delay: (i % 7) * 0.08,
}));

export function ConfettiOverlay() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-50">
      {PIECES.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '105vh', opacity: 0, rotate: 360 }}
          transition={{ duration: 2.2, delay: p.delay, ease: 'easeIn' }}
          style={{ left: p.left, backgroundColor: p.color }}
          className="absolute top-0 w-3 h-3 rounded-sm"
        />
      ))}
    </div>
  );
}
