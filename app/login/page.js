"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (isLogin) {
      const res = await signIn("credentials", {
        redirect: false,
        username,
        password,
      });
      if (res?.error) {
        setError("invalid username or password");
      } else {
        router.push("/");
        router.refresh();
      }
    } else {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "registration failed");
      } else {
        const signRes = await signIn("credentials", {
          redirect: false,
          username,
          password,
        });
        if (signRes?.error) {
          setError("login failed after registration");
        } else {
          router.push("/");
          router.refresh();
        }
      }
    }
    setLoading(false);
  }
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="glass-card w-full max-w-md p-8">
        <h1 className="text-2xl font-bold tracking-tight mb-6 text-center">
          {isLogin ? "login" : "register"}
        </h1>
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-3 rounded mb-4 text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-(--ink-muted) mb-1 ml-1">username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-(--surface-2) border border-(--line) rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-(--trace) transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm text-(--ink-muted) mb-1 ml-1">password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-(--surface-2) border border-(--line) rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-(--trace) transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-(--trace) text-(--bg) font-medium rounded-lg px-4 py-2.5 mt-2 hover:bg-(--trace-dark) transition-colors disabled:opacity-50"
          >
            {loading ? "processing..." : (isLogin ? "sign in" : "create account")}
          </button>
        </form>
        <div className="mt-6 text-center text-sm text-(--ink-muted)">
          {isLogin ? "don't have an account? " : "already have an account? "}
          <button 
            type="button" 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-(--trace) hover:underline"
          >
            {isLogin ? "register" : "login"}
          </button>
        </div>
      </div>
    </div>
  );
}
