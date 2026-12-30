import { useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';

const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#fbbf24'];

export default function Celebration({ winner, won }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <MotionConfig reducedMotion="user">
      <div role="dialog" aria-label="Game over" className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-black/70 p-4">
        {Array.from({ length: 60 }, (_, i) => (
          <motion.span key={i} aria-hidden className="absolute top-0 h-3 w-2"
            style={{ left: `${(i * 37) % 100}%`, background: colors[i % 5] }}
            initial={{ y: -20, rotate: 0 }} animate={{ y: '105vh', rotate: 720 }}
            transition={{ duration: 2.5 + (i % 5) * 0.4, delay: (i % 12) * 0.15, repeat: 2, ease: 'linear' }} />
        ))}
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="card relative text-center">
          <p className="text-6xl">{won ? '🏆' : '🎉'}</p>
          <h2 className="display my-2 text-3xl text-violet-700">{won ? 'You win!' : 'Game over'}</h2>
          <p className="mb-4 text-xl">Winner: <b>{winner}</b></p>
          <button autoFocus className="btn" onClick={() => setOpen(false)}>Close</button>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
