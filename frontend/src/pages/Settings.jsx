import { useState } from "react";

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

export default function Settings({ user, setUser }) {
  const [form, setForm] = useState({
    name: user?.name || "",
    role: user?.role || "pm",
    org_name: user?.org_name || "",
    org_type: user?.org_type || "private",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setSaved(false); };

  const save = async () => {
    if (!form.name) { setError("Name is required."); return; }
    setSaving(true);
    setError("");
    const res = await fetch(`${API}/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(r => r.json());
    if (res.ok) {
      setUser(res.user);
      setSaved(true);
    } else {
      setError("Failed to save changes.");
    }
    setSaving(false);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Settings</h1>

      <div className="max-w-2xl space-y-6">
        {/* PROFILE */}
        <div className="bg-slate-800 p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Profile</h2>

          {error && <p className="text-red-400 text-sm mb-4 bg-red-900/30 p-3 rounded">{error}</p>}
          {saved && <p className="text-green-400 text-sm mb-4 bg-green-900/30 p-3 rounded">Changes saved successfully.</p>}

          <div className="space-y-4">
            <div>
              <label className="text-gray-400 text-sm mb-1 block">Full Name</label>
              <input
                className="w-full bg-slate-700 p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 text-white"
                value={form.name}
                onChange={e => set("name", e.target.value)}
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Email (read-only)</label>
              <input
                className="w-full bg-slate-900 p-2 rounded text-gray-400 cursor-not-allowed"
                value={user?.email || ""}
                readOnly
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Role</label>
              <select
                className="w-full bg-slate-700 p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 text-white"
                value={form.role}
                onChange={e => set("role", e.target.value)}
              >
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Organization Name</label>
              <input
                className="w-full bg-slate-700 p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 text-white"
                value={form.org_name}
                onChange={e => set("org_name", e.target.value)}
                placeholder="Your organization"
              />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-1 block">Organization Type</label>
              <select
                className="w-full bg-slate-700 p-2 rounded outline-none focus:ring-2 focus:ring-blue-500 text-white"
                value={form.org_type}
                onChange={e => set("org_type", e.target.value)}
              >
                {ORG_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={save}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded text-sm disabled:opacity-50 transition"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* ACCOUNT INFO */}
        <div className="bg-slate-800 p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">Account</h2>
          <div className="text-sm text-gray-400 space-y-2">
            <div className="flex justify-between">
              <span>Account ID</span>
              <span className="text-gray-300">#{user?.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Email</span>
              <span className="text-gray-300">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span>Role</span>
              <span className="text-gray-300 capitalize">{ROLES.find(r => r.value === user?.role)?.label || user?.role}</span>
            </div>
          </div>
        </div>

        {/* AI SETTINGS */}
        <div className="bg-slate-800 p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-2">AI Configuration</h2>
          <p className="text-gray-400 text-sm mb-3">
            For Claude AI-powered analysis, set the <code className="bg-slate-700 px-1 rounded text-blue-300">ANTHROPIC_API_KEY</code> environment variable in your backend before starting the server.
          </p>
          <div className="bg-slate-900 p-3 rounded text-sm font-mono text-green-400">
            ANTHROPIC_API_KEY=sk-ant-... node server.js
          </div>
          <p className="text-gray-500 text-xs mt-2">Without an API key, the system falls back to intelligent rule-based analysis.</p>
        </div>
      </div>
    </div>
  );
}
