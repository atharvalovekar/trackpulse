import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Login({ setUser, goSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) { setError("Please fill all fields"); return; }
    setLoading(true);
    setError("");
    try {
      const data = await fetch(API + "/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }).then(r => r.json());
      if (data.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
      } else {
        setError(data.message || "Invalid credentials");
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
        width: "45%",
        background: "linear-gradient(145deg, #0d1117 0%, #111827 50%, #0f172a 100%)",
        borderRight: "1px solid #1e2537",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "48px",
      }}>
        {/* Logo */}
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

        {/* Hero text */}
        <div>
          <h1 style={{ fontSize: "36px", fontWeight: "800", lineHeight: "1.2", color: "#e2e8f0", marginBottom: "16px" }}>
            Risk-aware project management for modern teams
          </h1>
          <p style={{ fontSize: "15px", color: "#64748b", lineHeight: "1.7", marginBottom: "40px" }}>
            Track milestones, analyse delays, manage workforce, and get AI-powered insights — all in one place.
          </p>

          {/* Feature pills */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {[
              { icon: "📊", label: "Real-time portfolio health dashboard" },
              { icon: "🤖", label: "AI-powered delay root-cause analysis" },
              { icon: "👥", label: "Workforce & attendance management" },
              { icon: "⚡", label: "Automated risk scoring & alerts" },
            ].map(f => (
              <div key={f.label} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "32px", height: "32px",
                  background: "rgba(91,108,249,0.12)",
                  border: "1px solid rgba(91,108,249,0.2)",
                  borderRadius: "8px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "14px",
                }}>
                  {f.icon}
                </div>
                <span style={{ fontSize: "13px", color: "#94a3b8" }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer quote */}
        <p style={{ fontSize: "12px", color: "#334155", lineHeight: "1.6" }}>
          "Built for project managers who need clarity, not complexity."
        </p>
      </div>

      {/* RIGHT FORM PANEL */}
      <div style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px",
      }}>
        <div style={{ width: "100%", maxWidth: "380px" }}>
          <div style={{ marginBottom: "32px" }}>
            <h2 style={{ fontSize: "26px", fontWeight: "700", color: "#e2e8f0", marginBottom: "6px" }}>
              Welcome back
            </h2>
            <p style={{ color: "#64748b", fontSize: "14px" }}>
              Sign in to your PRISM workspace
            </p>
          </div>

          {error && (
            <div style={{
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "8px",
              padding: "12px 14px",
              marginBottom: "20px",
              color: "#fca5a5",
              fontSize: "13px",
            }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginBottom: "24px" }}>
            <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "12px", fontWeight: "500", color: "#94a3b8", letterSpacing: "0.04em" }}>
                WORK EMAIL
              </span>
              <input
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && login()}
                style={{
                  background: "#0d1117",
                  border: "1px solid #1e2537",
                  borderRadius: "8px",
                  padding: "11px 14px",
                  color: "#e2e8f0",
                  fontSize: "14px",
                  outline: "none",
                  transition: "border-color 0.15s",
                }}
                onFocus={e => e.target.style.borderColor = "#5b6cf9"}
                onBlur={e => e.target.style.borderColor = "#1e2537"}
              />
            </label>

            <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "12px", fontWeight: "500", color: "#94a3b8", letterSpacing: "0.04em" }}>
                PASSWORD
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && login()}
                style={{
                  background: "#0d1117",
                  border: "1px solid #1e2537",
                  borderRadius: "8px",
                  padding: "11px 14px",
                  color: "#e2e8f0",
                  fontSize: "14px",
                  outline: "none",
                  transition: "border-color 0.15s",
                }}
                onFocus={e => e.target.style.borderColor = "#5b6cf9"}
                onBlur={e => e.target.style.borderColor = "#1e2537"}
              />
            </label>
          </div>

          <button
            onClick={login}
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              background: loading ? "#3a4499" : "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
              border: "none",
              borderRadius: "8px",
              color: "white",
              fontSize: "14px",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "opacity 0.15s",
              letterSpacing: "0.02em",
            }}
          >
            {loading ? "Signing in…" : "Sign In →"}
          </button>

          <p style={{ marginTop: "20px", textAlign: "center", fontSize: "13px", color: "#64748b" }}>
            Don't have an account?{" "}
            <span
              onClick={goSignup}
              style={{ color: "#5b6cf9", cursor: "pointer", fontWeight: "500" }}
            >
              Create one free
            </span>
          </p>

          {/* Demo hint */}
          <div style={{
            marginTop: "28px",
            background: "rgba(91,108,249,0.06)",
            border: "1px solid rgba(91,108,249,0.15)",
            borderRadius: "8px",
            padding: "12px 14px",
          }}>
            <p style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px", fontWeight: "600", letterSpacing: "0.05em" }}>
              DEMO ACCOUNT
            </p>
            <p style={{ fontSize: "12px", color: "#94a3b8" }}>
              admin@prism.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
