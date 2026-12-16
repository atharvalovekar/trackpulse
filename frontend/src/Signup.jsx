import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ROLES = [
  { value: "pm",           label: "Project Manager"       },
  { value: "developer",    label: "Developer"             },
  { value: "product_owner",label: "Product Owner"         },
  { value: "admin",        label: "Organization Admin"    },
  { value: "govt",         label: "Government / Public"   },
  { value: "viewer",       label: "Stakeholder / Viewer"  },
];

const ORG_TYPES = [
  { value: "private",    label: "Private Company" },
  { value: "startup",    label: "Startup"         },
  { value: "enterprise", label: "Enterprise"      },
  { value: "govt",       label: "Government"      },
  { value: "ngo",        label: "NGO / Non-profit" },
];

export default function Signup({ goLogin, setUser, isDark, toggleTheme }) {
  const [form, setForm]   = useState({ email: "", password: "", name: "", role: "pm", org_name: "", org_type: "private" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const bg       = isDark ? "#07090f"  : "#f1f5f9";
  const surface  = isDark ? "#0d1117"  : "#ffffff";
  const border   = isDark ? "#1e2537"  : "#e2e8f0";
  const text      = isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = isDark ? "#64748b" : "#64748b";
  const textSm    = isDark ? "#94a3b8" : "#475569";
  const accent    = isDark ? "#5b6cf9" : "#4f5fe8";

  const inp = {
    background: isDark ? "#07090f" : "#f8fafc",
    border: `1px solid ${border}`,
    borderRadius: "8px",
    padding: "10px 14px",
    color: text, fontSize: "14px", outline: "none",
    width: "100%", boxSizing: "border-box",
  };

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const signup = async () => {
    if (!form.email || !form.password || !form.name) { setError("Name, email and password are required."); return; }
    setLoading(true); setError("");
    try {
      const data = await fetch(API + "/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      }).then(r => r.json());
      if (data.ok) { localStorage.setItem("user", JSON.stringify(data.user)); setUser(data.user); }
      else setError(data.message);
    } catch { setError("Connection error. Please try again."); }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: bg }}>
      {/* LEFT BRAND STRIP */}
      <div style={{
        width: "36%",
        background: isDark ? "linear-gradient(145deg,#0d1117 0%,#111827 50%,#0f172a 100%)" : "linear-gradient(145deg,#f0f4ff 0%,#e8eeff 100%)",
        borderRight: `1px solid ${border}`,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "40px 40px",
      }}>
        <button onClick={goLogin} style={{ display: "flex", alignItems: "center", gap: "6px", background: "transparent", border: "none", color: textMuted, fontSize: "13px", cursor: "pointer", padding: 0 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15,18 9,12 15,6"/></svg>
          Back to sign in
        </button>

        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "9px", marginBottom: "28px" }}>
            <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg,#5b6cf9,#8b5cf6)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span style={{ fontSize: "15px", fontWeight: "800", letterSpacing: "0.1em", color: text }}>TrackPulse</span>
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: "700", color: text, lineHeight: "1.3", marginBottom: "12px" }}>
            Your team's command center for every project
          </h2>
          <p style={{ color: textMuted, fontSize: "13px", lineHeight: "1.7", marginBottom: "24px" }}>
            Join teams who use TrackPulse to deliver projects on time, every time.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {["Free to get started", "Real-time risk analysis", "AI-powered recommendations"].map(item => (
              <div key={item} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: isDark ? "rgba(91,108,249,0.2)" : "rgba(79,95,232,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none"><path d="M2 6l2.5 2.5 5.5-5" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <span style={{ fontSize: "12px", color: textSm }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: "11px", color: isDark ? "#334155" : "#94a3b8" }}>No credit card required. Works offline.</p>
      </div>

      {/* RIGHT FORM */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px", overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
            <div>
              <h2 style={{ fontSize: "22px", fontWeight: "700", color: text, marginBottom: "4px" }}>Create your account</h2>
              <p style={{ fontSize: "13px", color: textMuted }}>Start managing projects smarter</p>
            </div>
            <button onClick={toggleTheme} style={{ width: "32px", height: "32px", borderRadius: "7px", background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)", border: `1px solid ${border}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: textMuted }}>
              {isDark ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
               : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>}
            </button>
          </div>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "11px 14px", marginBottom: "18px", color: "#fca5a5", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <FormField label="Full Name *"><input style={inp} placeholder="John Doe" value={form.name} onChange={e => set("name", e.target.value)} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} /></FormField>
            <FormField label="Work Email *"><input style={inp} placeholder="you@company.com" value={form.email} onChange={e => set("email", e.target.value)} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} /></FormField>
            <FormField label="Password *"><input type="password" style={inp} placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} /></FormField>
            <FormField label="Your Role"><select style={inp} value={form.role} onChange={e => set("role", e.target.value)}>{ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}</select></FormField>
            <FormField label="Organization"><input style={inp} placeholder="Acme Corp" value={form.org_name} onChange={e => set("org_name", e.target.value)} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} /></FormField>
            <FormField label="Org Type"><select style={inp} value={form.org_type} onChange={e => set("org_type", e.target.value)}>{ORG_TYPES.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select></FormField>
          </div>

          <button onClick={signup} disabled={loading} style={{
            width: "100%", padding: "12px",
            background: loading ? "#3a4499" : "linear-gradient(135deg,#5b6cf9,#4f5fe8)",
            border: "none", borderRadius: "8px", color: "white",
            fontSize: "14px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer",
            marginTop: "4px",
          }}>
            {loading ? "Creating account…" : "Create Account →"}
          </button>

          <p style={{ marginTop: "14px", textAlign: "center", fontSize: "13px", color: textMuted }}>
            Already have an account?{" "}
            <span onClick={goLogin} style={{ color: accent, cursor: "pointer", fontWeight: "500" }}>Sign in</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "10px", fontWeight: "700", letterSpacing: "0.06em", color: "#64748b", marginBottom: "5px" }}>
        {label.toUpperCase()}
      </label>
      {children}
    </div>
  );
}
