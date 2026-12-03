
"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export default function CreatePost() {
  const [title, setTitle] = useState("");
  const [contentMd, setContent] = useState("");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const token = localStorage.getItem("token");
    if (!token) {
      setMessage("Please log in first.");
      return;
    }

    const response = await fetch(`${API}/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ title, contentMd })
    });

    if (response.ok) {
      window.location.href = "/";
    } else {
      setMessage("Could not create post.");
    }
  }

  return (
    <main className="max-w-2xl mx-auto p-6 mt-10 panel">
      <h1 className="text-2xl font-bold mb-5">Create Discussion</h1>

      <form onSubmit={submit} className="space-y-4">
        <input
          className="border p-3 w-full rounded"
          placeholder="Discussion title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          className="border p-3 w-full rounded min-h-48"
          placeholder="Write your discussion..."
          value={contentMd}
          onChange={e => setContent(e.target.value)}
          required
        />

        <button className="primary">Publish Discussion</button>
      </form>

      {message && <p className="mt-3 text-red-600">{message}</p>}
    </main>
  );
}
