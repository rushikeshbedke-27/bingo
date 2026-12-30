import { Copy, Crown, Share2 } from 'lucide-react';
import { send } from '../services/socket.js';

export default function Lobby({ room, me, onLeave, act }) {
  const self = room.players.find((p) => p.id === me);
  const invite = `Join my Bingo room with code ${room.code}: ${location.origin}`;
  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="display text-4xl tracking-widest">{room.code}</h1>
        <div className="flex gap-2">
          <button className="btn" aria-label="Copy room code" onClick={() => navigator.clipboard?.writeText(room.code)}><Copy size={18} /></button>
          <a className="btn flex items-center gap-2" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(invite)}`}><Share2 size={18} />WhatsApp</a>
        </div>
      </div>
      <p>{room.players.filter((p) => p.connected).length} of 10 players connected</p>
      <ul className="space-y-2">
        {room.players.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl bg-slate-100 p-3">
            <span className="display grid size-10 place-items-center rounded-full bg-violet-600 text-white">{p.name[0].toUpperCase()}</span>
            <span className="flex-1">
              <b className="flex items-center gap-2">{p.name}{p.id === room.hostId && <span className="flex items-center gap-1 rounded-full bg-amber-300 px-2 text-xs"><Crown size={12} />Host</span>}</b>
              <small>{!p.connected ? 'Disconnected' : p.ready ? 'Ready' : 'Not ready'} · 🏆 Wins: {p.wins ?? 0}</small>
            </span>
            {me === room.hostId && p.id !== me && <button className="text-rose-600" onClick={() => send('room:kick', { id: p.id })}>Remove</button>}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => send('player:ready', { ready: !self?.ready })}>{self?.ready ? 'Not ready' : 'I’m ready'}</button>
        {me === room.hostId && <button className="btn" onClick={() => act('game:start')}>Start game</button>}
        <button className="ml-auto text-rose-600" onClick={onLeave}>Leave room</button>
      </div>
    </section>
  );
}
