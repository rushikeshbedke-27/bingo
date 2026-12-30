import { useState } from 'react';
import Celebration from '../components/Celebration.jsx';

export default function Game({ room, me, hand, act, onLeave }) {
  const [text, setText] = useState('');
  const host = me === room.hostId;
  const playing = room.status === 'playing';
  const mine = playing && room.turnId === me;
  const turnName = room.players.find((p) => p.id === room.turnId)?.name;
  const lines = room.players.find((p) => p.id === me)?.lines ?? 0;
  const call = (number) => { act('game:call', { number }); setText(''); };

  return (
    <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
      {room.winner && <Celebration winner={room.winner} won={room.winner.split(' & ').includes(room.players.find((p) => p.id === me)?.name)} />}
      <section className="card">
        <p role="status" className={`display mb-3 rounded-xl p-3 text-center ${room.winner || mine ? 'bg-amber-300' : 'bg-slate-100'}`}>
          {room.winner ? `Winner: ${room.winner}` : !playing ? 'Game paused' : mine ? 'Your turn. Call a number' : `${turnName}’s turn`}
        </p>
        <div className="mb-2 flex justify-center gap-4">
          {[...'BINGO'].map((l, i) => <b key={l} className={`display text-3xl ${i < lines ? 'text-amber-500 line-through' : 'text-violet-700'}`}>{l}</b>)}
        </div>
        <div className="grid grid-cols-5 gap-1">
          {hand.card.map((n) => {
            const on = room.called.includes(n);
            return <button key={n} disabled={on || !mine} onClick={() => call(n)}
              className={`aspect-square rounded-xl text-xl font-extrabold ${on ? 'bg-emerald-500 text-white' : 'bg-slate-100'}`}>{n}</button>;
          })}
        </div>
        <div className="mt-4 flex gap-2">
          <input className="field min-w-0" type="number" inputMode="numeric" min="1" max="25" aria-label="Number from 1 to 25" placeholder="Number 1–25"
            value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && mine && text && call(Number(text))} />
          <button className="btn" disabled={!mine || !text} onClick={() => call(Number(text))}>Call</button>
        </div>
      </section>
      <section className="space-y-4">
        <p className="display text-center text-6xl">{room.called.at(-1) ?? 'Start'}</p>
        <p>Called: {room.called.join(', ') || 'none yet'}</p>
        <ul>{room.players.map((p) => <li key={p.id}>{p.id === room.turnId && !room.winner ? '▶ ' : ''}{p.name}: {Math.min(p.lines, 5)}/5 lines, 🏆 {p.wins ?? 0}{!p.connected && ', disconnected'}</li>)}</ul>
        {host && <div className="flex gap-2">
          {!room.winner && <button className="btn" onClick={() => act('game:pause')}>{playing ? 'Pause' : 'Resume'}</button>}
          <button className="btn" onClick={() => act('game:reset')}>{room.winner ? 'New round' : 'End game'}</button>
        </div>}
        <button className="underline" onClick={onLeave}>Leave room</button>
      </section>
    </div>
  );
}
