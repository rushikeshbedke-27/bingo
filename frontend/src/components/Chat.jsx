import { useEffect, useRef, useState } from 'react';
import { send } from '../services/socket.js';

export default function Chat({ messages }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const list = useRef(null);
  const lastId = messages.at(-1)?.id;
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [lastId]);
  const post = async (value) => {
    const res = await send('chat:send', { text: value });
    setError(res.ok ? '' : res.error);
    if (res.ok && value === text) setText('');
  };
  return (
    <section className="card mt-4" aria-label="Chat">
      <h2 className="display mb-2">Chat</h2>
      <ul ref={list} className="h-40 overflow-y-auto break-words">
        {messages.map((m) => <li key={m.id}><b>{m.from}:</b> {m.text}</li>)}
        {!messages.length && <li className="text-slate-500">No messages yet. Say hello.</li>}
      </ul>
      <div className="my-2 flex flex-wrap gap-2 text-2xl">
        {['😀', '😂', '😎', '😮', '😢', '👏', '🔥', '🎉'].map((e) => <button key={e} onClick={() => post(e)}>{e}</button>)}
      </div>
      <div className="flex gap-2">
        <input className="field min-w-0" aria-label="Message" placeholder="Type a message" maxLength={200} value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text.trim() && post(text)} />
        <button className="btn" disabled={!text.trim()} onClick={() => post(text)}>Send</button>
      </div>
      {error && <p role="alert" className="mt-2 text-rose-600">{error}</p>}
    </section>
  );
}
