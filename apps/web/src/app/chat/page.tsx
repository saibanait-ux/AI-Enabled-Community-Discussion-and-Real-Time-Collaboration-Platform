"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

const WS = process.env.NEXT_PUBLIC_WS || "http://localhost:4001";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export default function Chat() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [roomId, setRoomId] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("Connecting...");
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setStatus("Please log in first.");
      return;
    }

    const socket = io(WS, { auth: { token } });
    socketRef.current = socket;

    socket.on("connect", () => setStatus("Connected"));
    socket.on("connect_error", () => setStatus("Connection failed"));
    socket.on("message:new", message => {
      setMessages(prev => [...prev, message]);
    });

    fetch(`${API}/rooms`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : [])
      .then(data => setRooms(data));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  function joinRoom(id: string) {
    setRoomId(id);
    setMessages([]);

    socketRef.current?.emit("room:join", id, (result: any) => {
      if (result?.messages) setMessages(result.messages);
      else setStatus(result?.error || "Could not join room");
    });
  }

  function sendMessage(e: React.FormEvent) {
    e.preventDefault();

    if (!roomId || !content.trim()) return;

    socketRef.current?.emit(
      "message:send",
      { roomId, content },
      (result: any) => {
        if (result?.error) setStatus(result.error);
        else setContent("");
      }
    );
  }

  return (
    <main className="max-w-5xl mx-auto p-5">
      <h1 className="text-2xl font-bold mb-2">Community Chat</h1>
      <p className="text-sm text-gray-500 mb-5">{status}</p>

      <div className="grid md:grid-cols-3 gap-4">
        <aside className="panel">
          <h2 className="font-bold mb-3">Chat Rooms</h2>
          {rooms.map(room => (
            <button
              key={room.id}
              onClick={() => joinRoom(room.id)}
              className="block p-2 w-full text-left hover:bg-gray-100 rounded"
            >
              # {room.name || "Private Chat"}
            </button>
          ))}
          {rooms.length === 0 && (
            <p className="text-sm text-gray-500">No rooms available.</p>
          )}
        </aside>

        <section className="panel md:col-span-2">
          <div className="min-h-72 space-y-3 mb-4">
            {messages.map(message => (
              <div key={message.id}>
                <strong>{message.user?.name || "Member"}</strong>
                <p>{message.content}</p>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              className="border p-3 rounded flex-1 min-w-0"
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write a message..."
            />
            <button className="primary">Send</button>
          </form>
        </section>
      </div>
    </main>
  );
}
