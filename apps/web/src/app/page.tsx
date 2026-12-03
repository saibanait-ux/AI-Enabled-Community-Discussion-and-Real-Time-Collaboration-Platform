
"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export default function Home() {
  const [posts, setPosts] = useState<any[]>([]);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setToken(localStorage.getItem("token") || "");
    fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      const response = await fetch(`${API}/posts`);
      if (!response.ok) throw new Error("Could not load posts");
      const data = await response.json();
      setPosts(data.posts || []);
    } catch {
      setError("Unable to connect to the community API.");
    }
  }

  async function vote(id: string, type: "UP" | "DOWN") {
    if (!token) {
      setError("Please log in before voting.");
      return;
    }

    const response = await fetch(`${API}/posts/${id}/vote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ type })
    });

    if (response.ok) fetchPosts();
    else setError("Voting failed.");
  }

  return (
    <main className="max-w-5xl mx-auto p-5 md:p-8">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">AI Community Hub</h1>
          <p className="text-gray-500 mt-1">
            Discuss, learn and collaborate.
          </p>
        </div>

        <nav className="flex gap-3">
          <a className="primary" href="/login">Login</a>
          <a className="primary" href="/chat">Open Chat</a>
        </nav>
      </header>

      <section className="panel mb-5">
        <h2 className="text-xl font-bold mb-3">Community Discussions</h2>
        <a href="/create-post" className="primary inline-block">
          + Create Discussion
        </a>
      </section>

      {error && <p className="text-red-600 mb-4">{error}</p>}

      <section className="space-y-4">
        {posts.map(post => (
          <article className="panel" key={post.id}>
            <p className="text-sm text-indigo-600">
              {post.category?.name || "General"}
            </p>

            <a href={`/post/${post.id}`}>
              <h2 className="text-xl font-bold mt-2">{post.title}</h2>
            </a>

            <p className="text-gray-600 mt-3 whitespace-pre-wrap">
              {post.contentMd.slice(0, 220)}
            </p>

            {post.aiSummary && (
              <p className="mt-3 text-sm bg-indigo-50 p-3 rounded">
                <strong>AI Summary:</strong> {post.aiSummary}
              </p>
            )}

            <div className="flex gap-4 mt-4 text-sm">
              <button onClick={() => vote(post.id, "UP")}>▲ Upvote</button>
              <button onClick={() => vote(post.id, "DOWN")}>▼ Downvote</button>
              <span>{post._count?.comments || 0} comments</span>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
