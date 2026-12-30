import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import register from './websocket/index.js';
import { getRoom } from './services/rooms.js';

const app = express();
app.use(express.static(fileURLToPath(new URL('../../frontend/dist', import.meta.url))));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.get('/api/rooms/:code', (req, res) => {
  const room = getRoom(req.params.code);
  room ? res.json({ status: room.status, players: room.players.size }) : res.status(404).json({ error: 'Room not found' });
});
const http = createServer(app);
register(new Server(http));
const port = process.env.PORT || 3001;
http.listen(port, () => {
  console.log(`Bingo is running: http://localhost:${port}`);
  for (const n of Object.values(networkInterfaces()).flat())
    if (n.family === 'IPv4' && !n.internal) console.log(`Same Wi-Fi: http://${n.address}:${port}`);
});
