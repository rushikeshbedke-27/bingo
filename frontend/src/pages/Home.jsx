import { useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';

const balls = [['B', 'bg-blue-500'], ['I', 'bg-violet-500'], ['N', 'bg-pink-500'], ['G', 'bg-emerald-500'], ['O', 'bg-amber-400']];

export default function Home({ online, enter }) {
  const [name, setName] = useState(localStorage.getItem('bingo-name') || '');
  const [code, setCode] = useState('');
  const ready = online && name.trim().length >= 2;
  const go = (event, data) => { localStorage.setItem('bingo-name', name); enter(event, { ...data, name }); };

  return (
    <MotionConfig reducedMotion="user">
      <h1 aria-label="Bingo" className="my-8 flex justify-center gap-2 sm:gap-4">
        {balls.map(([l, c], i) => (
          <motion.span key={l} initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', delay: i * 0.1 }}
            className={`${c} display grid size-14 place-items-center rounded-full shadow-xl sm:size-24`}>
            <span className="grid size-9 place-items-center rounded-full bg-white text-xl text-slate-900 sm:size-16 sm:text-4xl">{l}</span>
          </motion.span>
        ))}
      </h1>
      <div className="grid gap-6 md:grid-cols-[3fr_2fr]">
        <section className="card space-y-4">
          <div className="flex items-center gap-3">
            <div aria-hidden className="display grid size-12 shrink-0 place-items-center rounded-full bg-violet-600 text-white">{name.trim()[0]?.toUpperCase() || '?'}</div>
            <input className="field" aria-label="Your name" placeholder="Your name" maxLength={16} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button className="btn w-full" disabled={!ready} onClick={() => go('room:create', {})}>Create room</button>
          <div className="flex gap-2">
            <input className="field display min-w-0 uppercase" aria-label="Room code" placeholder="Code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.toUpperCase().trim())} />
            <button className="btn whitespace-nowrap" disabled={!ready || code.length < 5} onClick={() => go('room:join', { code })}>Join room</button>
          </div>
        </section>
        <section>
          <h2 className="display mb-3 text-lg">How to play</h2>
          <ol className="list-decimal space-y-2 pl-5 text-violet-100">
            <li>Create a room and share its code, or join with a friend’s code.</li>
            <li>Take turns calling a number from 1 to 25. It’s crossed off on every card.</li>
            <li>Complete 5 lines (rows, columns or diagonals) to win.</li>
          </ol>
          <h2 className="display mb-2 mt-6 text-lg">Game history</h2>
          <p className="text-violet-200">No games yet. Finished games will show up here.</p>
        </section>
      </div>
    </MotionConfig>
  );
}
