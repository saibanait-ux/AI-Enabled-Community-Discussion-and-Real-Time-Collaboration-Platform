"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      localStorage.setItem("token", data.accessToken);
      window.location.href = "/";
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="max-w-md mx-auto p-6 mt-16 panel">
      <h1 className="text-2xl font-bold mb-5">Join the Community</h1>

      <form onSubmit={submit} className="space-y-4">
        <input
          className="border p-3 w-full rounded"
          placeholder="Your name"
          value={name}
          onChange={e => setName(e.target.value)}
        />

        <input
          className="border p-3 w-full rounded"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          className="border p-3 w-full rounded"
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button className="primary w-full">Register</button>
      </form>

      {error && <p className="text-red-600 mt-3">{error}</p>}
      <a href="/login" className="text-indigo-600 block mt-4">
        Already registered? Login
      </a>
    </main>
  );
}
