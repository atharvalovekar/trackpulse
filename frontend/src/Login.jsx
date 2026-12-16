import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

function SunIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>;
}
function MoonIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>;
}
function BackIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15,18 9,12 15,6"/></svg>;
}

export default function Login({ setUser, goSignup, goLanding, isDark, toggleTheme }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const bg       = isDark ? "#07090f"  : "#f1f5f9";
  const surface  = isDark ? "#0d1117"  : "#ffffff";
  const border   = isDark ? "#1e2537"  : "#e2e8f0";
  const text      = isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = isDark ? "#64748b" : "#64748b";
  const textSm    = isDark ? "#94a3b8" : "#475569";
  const accent    = isDark ? "#5b6cf9" : "#4f5fe8";
  const panelBg   = isDark ? "#0d1117"  : "#ffffff";
  const sideBg    = isDark ? "linear-gradient(145deg,#0d1117 0%,#111827 50%,#0f172a 100%)" : "linear-gradient(145deg,#f0f4ff 0%,#e8eeff 100%)";

  const inp = {
    background: isDark ? "#07090f" : "#f8fafc",
    border: `1px solid ${border}`,
    borderRadius: "8px",
    padding: "11px 14px",
    color: text,
    fontSize: "14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };

  const login = async () => {
    if (!email || !password) { setError("Please fill all fields"); return; }
    setLoading(true); setError("");
    try {
      const data = await fetch(API + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }).then(r => r.json());
      if (data.ok) { localStorage.setItem("user", JSON.stringify(data.user)); setUser(data.user); }
      else setError(data.message || "Invalid credentials");
    } catch { setError("Connection error. Please try again."); }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: bg }}>

      {/* ── LEFT PANEL ── */}
      <div style={{
        width: "44%",
        background: sideBg,
        borderRight: `1px solid ${border}`,
        display: "flex", flexDirection: "column",
        justifyContent: "space-between",
        padding: "40px 48px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Back to home */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button onClick={goLanding} style={{
            display: "flex", alignItems: "center", gap: "6px",
            background: "transparent", border: "none",
            color: textMuted, fontSize: "13px", cursor: "pointer", padding: 0,
          }}>
            <BackIcon /> Back to home
          </button>
          <button onClick={toggleTheme} style={{
            width: "32px", height: "32px", borderRadius: "7px",
            background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
            border: `1px solid ${border}`,
            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: textMuted,
          }}>
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>

        <div>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px" }}>
            <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg,#5b6cf9,#8b5cf6)", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "16px", fontWeight: "800", letterSpacing: "0.1em", color: text }}>TrackPulse</div>
              <div style={{ fontSize: "10px", color: textMuted, letterSpacing: "0.04em" }}>PROJECT INTELLIGENCE</div>
            </div>
          </div>

          <h1 style={{ fontSize: "28px", fontWeight: "800", color: text, lineHeight: "1.2", marginBottom: "14px" }}>
            Risk-aware project management for modern teams
          </h1>
          <p style={{ fontSize: "14px", color: textMuted, lineHeight: "1.7", marginBottom: "32px" }}>
            Track milestones, analyse delays, manage workforce, and get AI-powered insights — all in one place.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {[
              { icon: "📊", label: "Real-time portfolio health dashboard" },
              { icon: "🤖", label: "AI-powered delay root-cause analysis" },
              { icon: "👥", label: "Workforce & attendance management"    },
              { icon: "⚡", label: "Automated risk scoring & alerts"      },
            ].map(f => (
              <div key={f.label} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div style={{ width: "30px", height: "30px", borderRadius: "7px", background: isDark ? "rgba(91,108,249,0.12)" : "rgba(79,95,232,0.1)", border: `1px solid ${isDark ? "rgba(91,108,249,0.2)" : "rgba(79,95,232,0.2)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "13px" }}>
                  {f.icon}
                </div>
                <span style={{ fontSize: "13px", color: textSm }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ fontSize: "11px", color: isDark ? "#334155" : "#94a3b8" }}>
          "Built for project managers who need clarity, not complexity."
        </p>
      </div>

      {/* ── RIGHT FORM ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px", background: bg }}>
        <div style={{ width: "100%", maxWidth: "360px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: "700", color: text, marginBottom: "6px" }}>Welcome back</h2>
          <p style={{ fontSize: "13px", color: textMuted, marginBottom: "28px" }}>Sign in to your TrackPulse workspace</p>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "11px 14px", marginBottom: "18px", color: "#fca5a5", fontSize: "13px" }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "13px", marginBottom: "20px" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "11px", fontWeight: "600", color: textMuted, letterSpacing: "0.05em" }}>WORK EMAIL</span>
              <input type="email" placeholder="you@company.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} style={inp} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
              <span style={{ fontSize: "11px", fontWeight: "600", color: textMuted, letterSpacing: "0.05em" }}>PASSWORD</span>
              <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && login()} style={inp} onFocus={e => e.target.style.borderColor = accent} onBlur={e => e.target.style.borderColor = border} />
            </label>
          </div>

          <button onClick={login} disabled={loading} style={{
            width: "100%", padding: "12px",
            background: loading ? "#3a4499" : "linear-gradient(135deg,#5b6cf9,#4f5fe8)",
            border: "none", borderRadius: "8px", color: "white",
            fontSize: "14px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer",
          }}>
            {loading ? "Signing in…" : "Sign In →"}
          </button>

          <p style={{ marginTop: "16px", textAlign: "center", fontSize: "13px", color: textMuted }}>
            Don't have an account?{" "}
            <span onClick={goSignup} style={{ color: accent, cursor: "pointer", fontWeight: "500" }}>Create one free</span>
          </p>

          <div style={{ marginTop: "24px", background: isDark ? "rgba(91,108,249,0.06)" : "rgba(79,95,232,0.06)", border: `1px solid ${isDark ? "rgba(91,108,249,0.15)" : "rgba(79,95,232,0.2)"}`, borderRadius: "8px", padding: "12px 14px" }}>
            <p style={{ fontSize: "10px", color: textMuted, marginBottom: "4px", fontWeight: "700", letterSpacing: "0.05em" }}>DEMO ACCOUNT</p>
            <p style={{ fontSize: "12px", color: textSm }}>admin@prism.com / admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
