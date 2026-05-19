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

const inp = {
  background: "#0d1117",
  border: "1px solid #1e2537",
  borderRadius: "8px",
  padding: "10px 14px",
  color: "#e2e8f0",
  fontSize: "14px",
  outline: "none",
  width: "100%",
  boxSizing: "border-box",
};

export default function Signup({ goLogin, setUser }) {
  const [form, setForm] = useState({ email: "", password: "", name: "", role: "pm", org_name: "", org_type: "private" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const signup = async () => {
    if (!form.email || !form.password || !form.name) {
      setError("Name, email and password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await fetch(API + "/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(r => r.json());
      if (data.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      } else {
        setError(data.message);
      }
    } catch {
      setError("Connection error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#07090f" }}>
      {/* LEFT BRAND PANEL */}
      <div style={{
        width: "38%",
        background: "linear-gradient(145deg, #0d1117 0%, #111827 50%, #0f172a 100%)",
        borderRight: "1px solid #1e2537",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "40px", height: "40px",
            background: "linear-gradient(135deg, #5b6cf9, #8b5cf6)",
            borderRadius: "10px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: "18px", fontWeight: "800", letterSpacing: "0.08em", color: "#e2e8f0" }}>PRISM</div>
            <div style={{ fontSize: "10px", color: "#64748b", letterSpacing: "0.05em", marginTop: "1px" }}>PROJECT INTELLIGENCE</div>
          </div>
        </div>

        <div>
          <h2 style={{ fontSize: "28px", fontWeight: "700", color: "#e2e8f0", lineHeight: "1.3", marginBottom: "12px" }}>
            Your team's command center for every project
          </h2>
          <p style={{ color: "#64748b", fontSize: "14px", lineHeight: "1.7" }}>
            Join teams who use PRISM to deliver projects on time, every time.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {["Free to get started", "Real-time risk analysis", "AI-powered recommendations"].map(item => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "rgba(91,108,249,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="#5b6cf9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <span style={{ fontSize: "13px", color: "#94a3b8" }}>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT FORM PANEL */}
      <div style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px",
        overflowY: "auto",
      }}>
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <div style={{ marginBottom: "28px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#e2e8f0", marginBottom: "6px" }}>
              Create your account
            </h2>
            <p style={{ color: "#64748b", fontSize: "14px" }}>Start managing projects smarter</p>
          </div>

          {error && (
            <div style={{
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "8px", padding: "12px 14px", marginBottom: "20px",
              color: "#fca5a5", fontSize: "13px",
            }}>
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
            <FormField label="Full Name *">
              <input style={inp} placeholder="John Doe" value={form.name} onChange={e => set("name", e.target.value)} />
            </FormField>
            <FormField label="Work Email *">
              <input style={inp} placeholder="you@company.com" value={form.email} onChange={e => set("email", e.target.value)} />
            </FormField>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "14px" }}>
            <FormField label="Password *">
              <input type="password" style={inp} placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} />
            </FormField>
            <FormField label="Your Role">
              <select style={inp} value={form.role} onChange={e => set("role", e.target.value)}>
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </FormField>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "24px" }}>
            <FormField label="Organization">
              <input style={inp} placeholder="Acme Corp" value={form.org_name} onChange={e => set("org_name", e.target.value)} />
            </FormField>
            <FormField label="Org Type">
              <select style={inp} value={form.org_type} onChange={e => set("org_type", e.target.value)}>
                {ORG_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </FormField>
          </div>

          <button
            onClick={signup}
            disabled={loading}
            style={{
              width: "100%", padding: "12px",
              background: loading ? "#3a4499" : "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
              border: "none", borderRadius: "8px", color: "white",
              fontSize: "14px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer",
              letterSpacing: "0.02em",
            }}
          >
            {loading ? "Creating account…" : "Create Account →"}
          </button>

          <p style={{ marginTop: "16px", textAlign: "center", fontSize: "13px", color: "#64748b" }}>
            Already have an account?{" "}
            <span onClick={goLogin} style={{ color: "#5b6cf9", cursor: "pointer", fontWeight: "500" }}>
              Sign in
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", letterSpacing: "0.06em", display: "block", marginBottom: "6px" }}>
        {label.toUpperCase()}
      </label>
      {children}
    </div>
  );
}
