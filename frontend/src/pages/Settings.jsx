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

const CARD = {
  background: "#0d1117",
  border: "1px solid #1e2537",
  borderRadius: "10px",
  padding: "24px",
  marginBottom: "16px",
};

const INP = {
  width: "100%",
  background: "#07090f",
  border: "1px solid #1e2537",
  borderRadius: "8px",
  padding: "10px 14px",
  color: "#e2e8f0",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
};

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
    setSaving(true); setError("");
    const res = await fetch(`${API}/users/${user.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(r => r.json());
    if (res.ok) { setUser(res.user); setSaved(true); }
    else setError("Failed to save changes.");
    setSaving(false);
  };

  return (
    <div style={{ maxWidth: "600px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>Settings</h1>
        <p style={{ fontSize: "13px", color: "#64748b" }}>Manage your profile and workspace preferences</p>
      </div>

      {/* Profile */}
      <div style={CARD}>
        <SectionTitle>Profile</SectionTitle>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "10px 14px", marginBottom: "16px", color: "#fca5a5", fontSize: "13px" }}>
            {error}
          </div>
        )}
        {saved && (
          <div style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.25)", borderRadius: "8px", padding: "10px 14px", marginBottom: "16px", color: "#86efac", fontSize: "13px" }}>
            Changes saved successfully.
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
          <Field label="Full Name">
            <input style={INP} value={form.name} onChange={e => set("name", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
          <Field label="Email (read-only)">
            <input style={{ ...INP, color: "#64748b", cursor: "not-allowed" }} value={user?.email || ""} readOnly />
          </Field>
          <Field label="Role">
            <select style={INP} value={form.role} onChange={e => set("role", e.target.value)}>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </Field>
          <Field label="Organization Type">
            <select style={INP} value={form.org_type} onChange={e => set("org_type", e.target.value)}>
              {ORG_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>
        </div>
        <div style={{ marginBottom: "20px" }}>
          <Field label="Organization Name">
            <input style={INP} value={form.org_name} onChange={e => set("org_name", e.target.value)}
              placeholder="Your organization"
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            onClick={save}
            disabled={saving}
            style={{
              padding: "10px 24px",
              background: saving ? "#3a4499" : "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
              border: "none", borderRadius: "8px", color: "white",
              fontSize: "13px", fontWeight: "600", cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Account info */}
      <div style={CARD}>
        <SectionTitle>Account</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {[
            ["Account ID", `#${user?.id}`],
            ["Email", user?.email],
            ["Role", ROLES.find(r => r.value === user?.role)?.label || user?.role],
          ].map(([label, value]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
              <span style={{ color: "#64748b" }}>{label}</span>
              <span style={{ color: "#e2e8f0" }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI config */}
      <div style={CARD}>
        <SectionTitle>AI Configuration</SectionTitle>
        <p style={{ fontSize: "13px", color: "#64748b", lineHeight: "1.6", marginBottom: "12px" }}>
          For Claude AI-powered analysis, set the{" "}
          <code style={{ background: "#1e2537", padding: "2px 6px", borderRadius: "4px", color: "#818cf8", fontSize: "12px" }}>
            ANTHROPIC_API_KEY
          </code>{" "}
          environment variable in your backend.
        </p>
        <div style={{
          background: "#07090f",
          border: "1px solid #1e2537",
          borderRadius: "8px",
          padding: "12px 16px",
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#4ade80",
        }}>
          ANTHROPIC_API_KEY=sk-ant-... node server.js
        </div>
        <p style={{ fontSize: "12px", color: "#475569", marginTop: "8px" }}>
          Without an API key, the system uses intelligent rule-based analysis.
        </p>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return <p style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", letterSpacing: "0.08em", marginBottom: "16px" }}>{children.toUpperCase()}</p>;
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "12px", fontWeight: "500", color: "#94a3b8", marginBottom: "6px" }}>{label}</label>
      {children}
    </div>
  );
}
