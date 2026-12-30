import { randomInt } from 'node:crypto';
export const LINES_TO_WIN = 5;
const range = (from, n) => Array.from({ length: n }, (_, i) => from + i);

// 1 to 25 in a different random order for each player
export function makeCard() {
  const pool = range(1, 25);
  return range(0, 25).map(() => pool.splice(randomInt(pool.length), 1)[0]);
}
const lines = [
  ...range(0, 5).map((r) => range(r * 5, 5)),
  ...range(0, 5).map((c) => range(0, 5).map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24], [4, 8, 12, 16, 20],
];
export const countLines = (card, called) => lines.filter((l) => l.every((i) => called.includes(card[i]))).length;

export function start(room) {
  Object.assign(room, { status: 'playing', called: [], winner: null, order: [...room.players.keys()], turn: 0 });
  for (const p of room.players.values()) p.card = makeCard();
  fixTurn(room);
}
// Skip players who have left or disconnected
export function fixTurn(room) {
  if (!['playing', 'paused'].includes(room.status)) return;
  for (let k = 0; k < room.order.length; k++) {
    const i = (room.turn + k) % room.order.length;
    if (room.players.get(room.order[i])?.connected) { room.turn = i; return; }
  }
}
export function call(room, player, n) {
  if (room.order[room.turn] !== player.id) throw new Error('Wait for your turn.');
  if (!Number.isInteger(n) || n < 1 || n > 25) throw new Error('Type a whole number from 1 to 25.');
  if (room.called.includes(n)) throw new Error(`${n} has already been called.`);
  room.called.push(n);
  const winners = [...room.players.values()].filter((p) => countLines(p.card, room.called) >= LINES_TO_WIN);
  winners.forEach((p) => { p.wins = (p.wins ?? 0) + 1; });
  if (winners.length) Object.assign(room, { status: 'finished', winner: winners.map((p) => p.name).join(' & ') });
  else { room.turn = (room.turn + 1) % room.order.length; fixTurn(room); }
}
export const hand = (p) => ({ card: p.card });
