import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Login({ setUser, goSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = () => {
    if (!email || !password) { setError("Please fill all fields"); return; }
    fetch(API + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.ok) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        } else {
          setError(data.message || "Invalid credentials");
        }
      });
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-900">
      <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-sm shadow-lg">
        <h2 className="text-2xl font-bold mb-1 text-center">Welcome back</h2>
        <p className="text-gray-400 text-sm text-center mb-6">Project Risk Intelligence & Smart Management</p>

        {error && <p className="text-red-400 text-sm mb-4 bg-red-900/30 p-3 rounded">{error}</p>}

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Email</label>
          <input
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="you@company.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
          />
        </div>

        <div className="mb-6">
          <label className="text-gray-400 text-xs mb-1 block">Password</label>
          <input
            type="password"
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && login()}
          />
        </div>

        <button
          onClick={login}
          className="w-full bg-blue-600 p-2 rounded hover:bg-blue-700 transition font-medium"
        >
          Sign In
        </button>

        <p
          onClick={goSignup}
          className="mt-4 text-center text-blue-400 cursor-pointer text-sm hover:underline"
        >
          Don't have an account? Sign up
        </p>
      </div>
    </div>
  );
}
