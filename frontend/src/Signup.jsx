import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ROLES = [
  { value: "pm", label: "Project Manager" },
  { value: "developer", label: "Developer" },
  { value: "product_owner", label: "Product Owner" },
  { value: "admin", label: "Organization Admin" },
  { value: "govt", label: "Government / Public Org" },
  { value: "viewer", label: "Stakeholder / Viewer" },
];

const ORG_TYPES = [
  { value: "private", label: "Private Company" },
  { value: "startup", label: "Startup" },
  { value: "enterprise", label: "Enterprise" },
  { value: "govt", label: "Government" },
  { value: "ngo", label: "NGO / Non-profit" },
];

export default function Signup({ goLogin, setUser }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", role: "pm", org_name: "", org_type: "private" });
  const [error, setError] = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const signup = () => {
    if (!form.email || !form.password || !form.name) {
      setError("Name, email and password are required.");
      return;
    }
    fetch(API + "/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then(r => r.json())
      .then(data => {
        if (data.ok) {
          localStorage.setItem("user", JSON.stringify(data.user));
          setUser(data.user);
        } else {
          setError(data.message);
        }
      });
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 py-8">
      <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-md shadow-lg">
        <h2 className="text-2xl font-bold mb-2 text-center">Create Account</h2>
        <p className="text-gray-400 text-sm text-center mb-6">Project Risk Intelligence & Smart Management</p>

        {error && <p className="text-red-400 text-sm mb-4 bg-red-900/30 p-3 rounded">{error}</p>}

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Full Name *</label>
          <input
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="John Doe"
            value={form.name}
            onChange={e => set("name", e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Work Email *</label>
          <input
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="you@company.com"
            value={form.email}
            onChange={e => set("email", e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Password *</label>
          <input
            type="password"
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="••••••••"
            value={form.password}
            onChange={e => set("password", e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Your Role</label>
          <select
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            value={form.role}
            onChange={e => set("role", e.target.value)}
          >
            {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>

        <div className="mb-3">
          <label className="text-gray-400 text-xs mb-1 block">Organization Name</label>
          <input
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Acme Corp"
            value={form.org_name}
            onChange={e => set("org_name", e.target.value)}
          />
        </div>

        <div className="mb-6">
          <label className="text-gray-400 text-xs mb-1 block">Organization Type</label>
          <select
            className="w-full p-2 bg-slate-700 rounded outline-none focus:ring-2 focus:ring-blue-500"
            value={form.org_type}
            onChange={e => set("org_type", e.target.value)}
          >
            {ORG_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <button
          onClick={signup}
          className="w-full bg-blue-600 p-2 rounded hover:bg-blue-700 transition font-medium"
        >
          Create Account
        </button>

        <p
          onClick={goLogin}
          className="mt-4 text-center text-blue-400 cursor-pointer text-sm hover:underline"
        >
          Already have an account? Login
        </p>
      </div>
    </div>
  );
}
