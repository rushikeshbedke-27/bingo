import { randomUUID } from 'node:crypto';
import * as G from '../services/game.js';
import * as R from '../services/rooms.js';

export default function register(io) {
  const hits = new Map(); // per-IP limit on create/join
  setInterval(() => hits.clear(), 60_000).unref();

  io.on('connection', (socket) => {
    const update = (room) => G.fixTurn(room) ?? io.to(room.code).emit('room:update', R.view(room));
    const current = () => {
      const room = R.getRoom(socket.data.code);
      const me = room?.players.get(socket.data.id);
      if (!me) throw new Error('You are no longer in that room.');
      return { room, me };
    };
    const enter = (room, player) => {
      Object.assign(socket.data, { code: room.code, id: player.id });
      socket.join([room.code, player.id]);
      player.connected = true;
      R.passHost(room);
      update(room);
      if (player.card) socket.emit('card', G.hand(player));
      return { session: { code: room.code, id: player.id, token: player.token }, room: R.view(room) };
    };
    const limit = () => {
      const ip = socket.handshake.address;
      hits.set(ip, (hits.get(ip) ?? 0) + 1);
      if (hits.get(ip) > 30) throw new Error('Too many attempts. Wait a minute.');
    };
    const on = (event, fn) => socket.on(event, (data, ack) => {
      if (typeof ack !== 'function') return;
      try { ack({ ok: true, ...fn(data ?? {}) }); }
      catch (e) { ack({ ok: false, error: e.message }); }
    });
    const free = () => { if (socket.data.code) throw new Error('Leave your current room first.'); };

    on('room:create', ({ name }) => { free(); limit(); const r = R.createRoom(name); return enter(r.room, r.player); });
    on('room:join', ({ code, name }) => { free(); limit(); const r = R.joinRoom(code, name); return enter(r.room, r.player); });
    on('room:resume', ({ code, id, token }) => {
      const room = R.getRoom(code);
      const player = room?.players.get(id);
      if (!player || player.token !== token) throw new Error('Your previous room has closed.');
      return enter(room, player);
    });
    on('player:ready', ({ ready }) => { const { room, me } = current(); me.ready = !!ready; update(room); });

    const host = () => {
      const c = current();
      if (c.me.id !== c.room.hostId) throw new Error('Only the host can do that.');
      return c;
    };
    const need = (ok) => { if (!ok) throw new Error('That is not possible right now.'); };
    on('game:start', () => {
      const { room } = host(); need(room.status === 'lobby');
      if ([...room.players.values()].filter((p) => p.connected).length < 2) throw new Error('You need at least 2 players.');
      G.start(room);
      for (const p of room.players.values()) io.to(p.id).emit('card', G.hand(p));
      update(room);
    });
    on('game:call', ({ number }) => {
      const { room, me } = current(); need(room.status === 'playing');
      G.call(room, me, number); update(room);
    });
    on('game:pause', () => {
      const { room } = host(); need(['playing', 'paused'].includes(room.status));
      room.status = room.status === 'playing' ? 'paused' : 'playing'; update(room);
    });
    on('game:reset', () => {
      const { room } = host();
      Object.assign(room, { status: 'lobby', called: [], winner: null, chat: [] });
      for (const p of room.players.values()) { delete p.card; p.ready = false; }
      update(room);
    });

    on('chat:send', ({ text }) => {
      const { room, me } = current();
      const message = String(text ?? '').trim().slice(0, 200);
      if (!message) throw new Error('Type a message first.');
      if (Date.now() - (socket.data.lastChat ?? 0) < 500) throw new Error('Slow down a little.');
      socket.data.lastChat = Date.now();
      room.chat = [...(room.chat ?? []), { id: randomUUID(), from: me.name, text: message }].slice(-50);
      update(room);
    });

    const exit = (room, id) => {
      io.in(id).socketsLeave([room.code, id]);
      R.removePlayer(room, id);
      update(room);
    };
    on('room:leave', () => { const { room, me } = current(); exit(room, me.id); socket.data = {}; });
    on('room:kick', ({ id }) => {
      const { room, me } = current();
      if (me.id !== room.hostId) throw new Error('Only the host can remove players.');
      if (id === me.id || !room.players.has(id)) throw new Error('That player cannot be removed.');
      io.to(id).emit('room:removed');
      for (const s of io.sockets.sockets.values()) if (s.data.id === id) s.data = {};
      exit(room, id);
    });

    socket.on('disconnect', async () => {
      const room = R.getRoom(socket.data.code);
      const me = room?.players.get(socket.data.id);
      if (!me || (await io.in(me.id).fetchSockets()).length) return;
      me.connected = false;
      R.passHost(room);
      update(room);
      R.expireIfAbandoned(room);
    });
  });
}
