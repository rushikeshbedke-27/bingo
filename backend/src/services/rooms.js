import { randomInt, randomUUID } from 'node:crypto';
import { countLines } from './game.js';
const rooms = new Map(); // in memory; swap for Redis to run several servers
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const clean = (n) => String(n ?? '').trim().slice(0, 16);
export const getRoom = (code) => rooms.get(String(code ?? '').toUpperCase());

function addPlayer(room, name) {
  const username = clean(name);
  if (username.length < 2) throw new Error('Use a name with at least 2 characters.');
  const players = [...room.players.values()];
  if (players.length >= 10) throw new Error('That room is full (10 players).');
  if (players.some((p) => p.name.toLowerCase() === username.toLowerCase()))
    throw new Error('Someone in that room already has this name.');
  const player = { id: randomUUID(), token: randomUUID(), name: username, ready: false, connected: true };
  room.players.set(player.id, player);
  room.hostId ??= player.id;
  return player;
}

export function createRoom(name) {
  let code;
  do code = Array.from({ length: 5 }, () => ABC[randomInt(ABC.length)]).join('');
  while (rooms.has(code));
  const room = { code, status: 'lobby', hostId: null, players: new Map() };
  const player = addPlayer(room, name);
  rooms.set(code, room);
  return { room, player };
}

export function joinRoom(code, name) {
  const room = getRoom(code);
  if (!room) throw new Error('No room has that code. Check it and try again.');
  if (room.status !== 'lobby') throw new Error('That game has already started.');
  return { room, player: addPlayer(room, name) };
}

export function passHost(room) {
  if (room.players.get(room.hostId)?.connected) return;
  const next = [...room.players.values()].find((p) => p.connected);
  if (next) room.hostId = next.id;
}

export function removePlayer(room, id) {
  room.players.delete(id);
  passHost(room);
  if (!room.players.size) rooms.delete(room.code);
}

export function expireIfAbandoned(room) {
  setTimeout(() => {
    if (![...room.players.values()].some((p) => p.connected)) rooms.delete(room.code);
  }, 10 * 60_000).unref();
}

// Public view: never includes session tokens
export const view = (room) => ({
  code: room.code, status: room.status, hostId: room.hostId,
  players: [...room.players.values()].map(({ token, card, ...p }) => ({ ...p, lines: card ? countLines(card, room.called) : 0 })),
  called: room.called ?? [], turnId: room.order?.[room.turn] ?? null, winner: room.winner ?? null, chat: room.chat ?? [],
});
