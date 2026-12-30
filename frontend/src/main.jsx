import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Game from './pages/Game.jsx';
import Chat from './components/Chat.jsx';
import Lobby from './pages/Lobby.jsx';
import { socket, send } from './services/socket.js';
import './styles/index.css';

const saved = () => JSON.parse(sessionStorage.getItem('bingo') || 'null');

function App() {
  const [room, setRoom] = useState(null);
  const [me, setMe] = useState(saved()?.id);
  const [online, setOnline] = useState(socket.connected);
  const [toast, setToast] = useState('');

  const [hand, setHand] = useState(null);
  const act = async (event, data) => { const res = await send(event, data); setToast(res.ok ? '' : res.error); };
  const reset = (message = '') => { sessionStorage.removeItem('bingo'); setRoom(null); setToast(message); };
  const enter = async (event, data) => {
    const res = await send(event, data);
    if (!res.ok) return event === 'room:resume' ? reset(res.error) : setToast(res.error);
    sessionStorage.setItem('bingo', JSON.stringify(res.session));
    setMe(res.session.id); setRoom(res.room); setToast('');
  };

  useEffect(() => {
    const up = () => { setOnline(true); if (saved()) enter('room:resume', saved()); };
    const down = () => setOnline(false);
    const removed = () => reset('The host removed you from the room.');
    socket.on('connect', up).on('disconnect', down).on('room:update', setRoom).on('room:removed', removed).on('card', setHand);
    if (socket.connected) up();
    return () => { socket.off('connect', up).off('disconnect', down).off('room:update', setRoom).off('room:removed', removed).off('card', setHand); };
  }, []);

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-8">
      {!online && <p role="status" className="mb-4 rounded-xl bg-amber-300 p-3 text-slate-900">Connecting to the server…</p>}
      {toast && <p role="alert" onClick={() => setToast('')} className="mb-4 rounded-xl bg-rose-500 p-3">{toast}</p>}
      {room && room.status !== 'lobby' && hand ? <Game room={room} me={me} hand={hand} act={act} onLeave={async () => { await send('room:leave'); reset(); }} />
        : room ? <Lobby act={act} room={room} me={me} onLeave={async () => { await send('room:leave'); reset(); }} />
            : <Home online={online} enter={enter} />}
      {room && <Chat messages={room.chat} />}
    </main>
  );
}
createRoot(document.getElementById('root')).render(<App />);
