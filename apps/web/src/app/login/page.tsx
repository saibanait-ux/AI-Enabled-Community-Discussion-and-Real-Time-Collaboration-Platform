"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      localStorage.setItem("token", data.accessToken);
      window.location.href = "/";
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <main className="max-w-md mx-auto p-6 mt-16 panel">
      <h1 className="text-2xl font-bold mb-5">Welcome Back</h1>

      <form onSubmit={submit} className="space-y-4">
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
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button className="primary w-full">Login</button>
      </form>

      {error && <p className="text-red-600 mt-3">{error}</p>}

      <a href="/register" className="text-indigo-600 block mt-4">
        Create an account
      </a>
    </main>
  );
}
