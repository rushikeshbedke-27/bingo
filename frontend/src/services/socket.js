import { io } from 'socket.io-client';
export const socket = io();
export const send = (event, data) => new Promise((resolve) =>
  socket.timeout(5000).emit(event, data, (err, res) =>
    resolve(err ? { ok: false, error: 'The server did not respond. Try again.' } : res)));
