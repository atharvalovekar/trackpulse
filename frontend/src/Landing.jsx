import React, { useState, useEffect, useRef } from "react";

/* ── Demo data shown in live preview mockup ── */
const DEMO_PROJECTS = [
  { name: "Jaipur Highway Bridge", progress: 72, health: "on-track",  cat: "Infrastructure" },
  { name: "Chennai Metro Phase 3", progress: 34, health: "at-risk",   cat: "Construction"   },
  { name: "Rajasthan Solar Farm",  progress: 91, health: "ahead",     cat: "Energy"         },
  { name: "Mumbai Port Logistics", progress: 18, health: "critical",  cat: "Logistics"      },
];

const HEALTH = {
  "on-track": { color: "#22c55e", bg: "rgba(34,197,94,0.1)",   label: "On Track" },
  "at-risk":  { color: "#f97316", bg: "rgba(249,115,22,0.1)",  label: "At Risk"  },
  "ahead":    { color: "#818cf8", bg: "rgba(129,140,248,0.1)", label: "Ahead"    },
  "critical": { color: "#ef4444", bg: "rgba(239,68,68,0.1)",   label: "Critical" },
};

const FEATURES = [
  {
    icon: "⚡",
    title: "Risk Intelligence Engine",
    color: "#f97316",
    desc: "Real-time risk scoring across your entire portfolio. Visual health dashboards flag projects going off-track before deadlines are missed.",
  },
  {
    icon: "🤖",
    title: "AI Root-Cause Analysis",
    color: "#818cf8",
    desc: "Claude AI reads your delay logs and surfaces what's actually causing slippage — with specific, prioritised recovery actions per project.",
  },
  {
    icon: "👥",
    title: "Workforce Control Center",
    color: "#06b6d4",
    desc: "Register employees, track daily attendance, calculate payroll automatically, and spot understaffed projects before they fall behind.",
  },
  {
    icon: "📊",
    title: "Portfolio Reports & Export",
    color: "#22c55e",
    desc: "Executive-ready budget utilisation, milestone completion, and CSV exports. Everything stakeholders ask for, one click away.",
  },
];

const STATS = [
  { value: "9+",    label: "Project types supported",     sub: "Software to infrastructure"   },
  { value: "14",    label: "Delay factors tracked",        sub: "Per project, per category"    },
  { value: "100%",  label: "Free to start",                sub: "No credit card required"      },
];

/* ── Main component ── */
export default function Landing({ onLogin, onSignup, isDark, toggleTheme }) {
  const [animated, setAnimated]       = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const [mockTab, setMockTab]         = useState("dashboard");
  const [barsVisible, setBarsVisible] = useState(false);
  const barsRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 80);
    return () => clearTimeout(t);
  }, []);

  /* animate progress bars when hero mockup enters viewport */
  useEffect(() => {
    const el = barsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setBarsVisible(true); }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const bg       = isDark ? "#07090f" : "#f1f5f9";
  const surface  = isDark ? "#0d1117" : "#ffffff";
  const border   = isDark ? "#1e2537" : "#e2e8f0";
  const text      = isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = isDark ? "#64748b" : "#64748b";
  const textSm    = isDark ? "#94a3b8" : "#475569";
  const accent    = isDark ? "#5b6cf9" : "#4f5fe8";
  const surfaceRaised = isDark ? "#141926" : "#f8fafc";

  const C = { bg, surface, border, text, textMuted, textSm, accent, surfaceRaised };

  return (
    <div style={{ background: bg, color: text, minHeight: "100vh", overflowX: "hidden" }}>
      <AnimatedStyles />

      {/* ── NAVBAR ── */}
      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: isDark ? "rgba(7,9,15,0.85)" : "rgba(241,245,249,0.9)",
        backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${border}`,
        padding: "0 48px",
        height: "60px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: "32px", height: "32px",
            background: "linear-gradient(135deg, #5b6cf9, #8b5cf6)",
            borderRadius: "8px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{ fontSize: "15px", fontWeight: "800", letterSpacing: "0.1em", color: text }}>TrackPulse</span>
        </div>

        {/* Nav links */}
        <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
          {["Features", "How it works", "Pricing"].map(link => (
            <span key={link} style={{ fontSize: "13px", color: textMuted, cursor: "pointer", transition: "color 0.15s" }}
              onMouseEnter={e => e.target.style.color = text}
              onMouseLeave={e => e.target.style.color = textMuted}>
              {link}
            </span>
          ))}
        </div>

        {/* Right side actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            style={{
              width: "36px", height: "36px",
              borderRadius: "8px",
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)",
              border: `1px solid ${border}`,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              color: textSm, transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = accent; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"; e.currentTarget.style.color = textSm; }}
          >
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>

          <button onClick={onLogin} style={{
            padding: "8px 16px",
            background: "transparent", border: `1px solid ${border}`,
            borderRadius: "8px", color: textSm, fontSize: "13px", cursor: "pointer",
          }}>Sign In</button>

          <button onClick={onSignup} style={{
            padding: "8px 18px",
            background: "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
            border: "none", borderRadius: "8px", color: "white", fontSize: "13px",
            fontWeight: "600", cursor: "pointer",
          }}>Get Started →</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ padding: "72px 48px 56px", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "56px", alignItems: "center" }}>
          {/* Left: copy */}
          <div>
            <div className="fade-in-up" style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "rgba(91,108,249,0.1)", border: "1px solid rgba(91,108,249,0.25)",
              borderRadius: "20px", padding: "5px 14px",
              fontSize: "12px", color: accent, fontWeight: "600",
              letterSpacing: "0.04em", marginBottom: "24px",
            }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: accent, animation: "pulse-dot 2s ease-in-out infinite" }} />
              AI-POWERED PROJECT INTELLIGENCE
            </div>

            <h1 className="fade-in-up delay-1" style={{
              fontSize: "clamp(32px, 4vw, 52px)",
              fontWeight: "800",
              lineHeight: "1.1",
              color: text,
              marginBottom: "20px",
              letterSpacing: "-0.02em",
            }}>
              Stop managing projects.<br />
              <span style={{ background: "linear-gradient(90deg, #5b6cf9, #8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Start predicting them.
              </span>
            </h1>

            <p className="fade-in-up delay-2" style={{
              fontSize: "16px", color: textSm, lineHeight: "1.7",
              marginBottom: "36px", maxWidth: "440px",
            }}>
              TrackPulse combines real-time risk analysis, AI-powered delay forensics, and full workforce tracking so your projects always land on time.
            </p>

            <div className="fade-in-up delay-3" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button onClick={onSignup} style={{
                padding: "13px 28px",
                background: "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
                border: "none", borderRadius: "9px", color: "white",
                fontSize: "14px", fontWeight: "700", cursor: "pointer",
                boxShadow: "0 4px 20px rgba(91,108,249,0.35)",
              }}>
                Start for free →
              </button>
              <button onClick={onLogin} style={{
                padding: "13px 24px",
                background: "transparent",
                border: `1px solid ${border}`,
                borderRadius: "9px", color: textSm, fontSize: "14px", cursor: "pointer",
              }}>
                Sign in to your workspace
              </button>
            </div>

            <div className="fade-in-up delay-4" style={{ display: "flex", gap: "24px", marginTop: "28px", flexWrap: "wrap" }}>
              {["No credit card", "Works offline", "Export to CSV"].map(badge => (
                <span key={badge} style={{ fontSize: "12px", color: textMuted, display: "flex", alignItems: "center", gap: "5px" }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l2.5 2.5 5.5-5" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Right: dashboard mockup */}
          <div className="fade-in-up delay-3 float-anim" ref={barsRef}>
            <DashboardMockup C={C} isDark={isDark} barsVisible={barsVisible} mockTab={mockTab} setMockTab={setMockTab} />
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ background: surface, borderTop: `1px solid ${border}`, borderBottom: `1px solid ${border}`, padding: "40px 48px" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0" }}>
          {STATS.map((s, i) => (
            <div key={i} className="fade-in-up" style={{
              textAlign: "center", padding: "8px 32px",
              borderRight: i < STATS.length - 1 ? `1px solid ${border}` : "none",
            }}>
              <div style={{ fontSize: "36px", fontWeight: "800", color: accent, letterSpacing: "-0.02em" }}>{s.value}</div>
              <div style={{ fontSize: "13px", fontWeight: "600", color: text, marginTop: "4px" }}>{s.label}</div>
              <div style={{ fontSize: "11px", color: textMuted, marginTop: "3px" }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding: "80px 48px", maxWidth: "1200px", margin: "0 auto" }} id="features">
        <div style={{ textAlign: "center", marginBottom: "56px" }}>
          <div className="fade-in-up" style={{ fontSize: "11px", fontWeight: "700", color: accent, letterSpacing: "0.1em", marginBottom: "12px" }}>CAPABILITIES</div>
          <h2 className="fade-in-up delay-1" style={{ fontSize: "clamp(26px,3vw,38px)", fontWeight: "800", color: text, letterSpacing: "-0.02em", marginBottom: "12px" }}>
            Everything to ship projects on time
          </h2>
          <p className="fade-in-up delay-2" style={{ fontSize: "15px", color: textSm, maxWidth: "480px", margin: "0 auto", lineHeight: "1.7" }}>
            From kick-off to closure — track delays, risks, people, and budgets in one command center.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: "24px", alignItems: "start" }}>
          {/* Feature tabs */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {FEATURES.map((f, i) => (
              <button
                key={i}
                onClick={() => setActiveFeature(i)}
                style={{
                  background: activeFeature === i ? surface : "transparent",
                  border: `1px solid ${activeFeature === i ? border : "transparent"}`,
                  borderRadius: "10px",
                  padding: "16px 18px",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s",
                  boxShadow: activeFeature === i ? "var(--shadow-sm)" : "none",
                }}
                onMouseEnter={e => { if (activeFeature !== i) e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)"; }}
                onMouseLeave={e => { if (activeFeature !== i) e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                  <span style={{ fontSize: "18px" }}>{f.icon}</span>
                  <span style={{ fontSize: "13px", fontWeight: "600", color: text }}>{f.title}</span>
                  {activeFeature === i && (
                    <div style={{ marginLeft: "auto", width: "6px", height: "6px", borderRadius: "50%", background: f.color }} />
                  )}
                </div>
                {activeFeature === i && (
                  <p style={{ fontSize: "12px", color: textMuted, lineHeight: "1.6", margin: 0, paddingLeft: "28px" }}>{f.desc}</p>
                )}
              </button>
            ))}
          </div>

          {/* Feature preview panel */}
          <div style={{
            background: surface, border: `1px solid ${border}`,
            borderRadius: "14px", overflow: "hidden",
            boxShadow: "var(--shadow)",
            minHeight: "320px",
          }}>
            <FeaturePreview feature={FEATURES[activeFeature]} idx={activeFeature} C={C} isDark={isDark} />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section style={{ background: surface, borderTop: `1px solid ${border}`, padding: "72px 48px" }} id="how-it-works">
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "52px" }}>
            <div style={{ fontSize: "11px", fontWeight: "700", color: accent, letterSpacing: "0.1em", marginBottom: "12px" }}>WORKFLOW</div>
            <h2 style={{ fontSize: "clamp(24px,3vw,34px)", fontWeight: "800", color: text, letterSpacing: "-0.02em" }}>
              Up and running in minutes
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", position: "relative" }}>
            {[
              { step: "01", title: "Create your project", desc: "Name it, set a deadline, assign a budget and workforce count. Takes 30 seconds." },
              { step: "02", title: "Log delays as they happen", desc: "Categorise delay factors and their impact in days. The system builds your risk profile automatically." },
              { step: "03", title: "Get AI-powered clarity", desc: "Click 'Analyse' and Claude AI returns root causes, recovery actions, and a risk score. No prompting needed." },
            ].map((item, i) => (
              <div key={i} style={{
                background: surfaceRaised, border: `1px solid ${border}`,
                borderRadius: "12px", padding: "24px 22px",
                position: "relative",
              }}>
                <div style={{
                  fontSize: "11px", fontWeight: "800", color: accent,
                  letterSpacing: "0.12em", marginBottom: "14px",
                  fontVariantNumeric: "tabular-nums",
                }}>{item.step}</div>
                <h3 style={{ fontSize: "14px", fontWeight: "700", color: text, marginBottom: "8px" }}>{item.title}</h3>
                <p style={{ fontSize: "13px", color: textMuted, lineHeight: "1.6", margin: 0 }}>{item.desc}</p>
                {i < 2 && (
                  <div style={{
                    position: "absolute", right: "-16px", top: "50%",
                    transform: "translateY(-50%)",
                    width: "32px", height: "32px",
                    background: surface, border: `1px solid ${border}`,
                    borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    zIndex: 2, color: textMuted, fontSize: "12px",
                  }}>→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "80px 48px", textAlign: "center", background: bg }}>
        <div style={{ maxWidth: "560px", margin: "0 auto" }}>
          <div style={{ fontSize: "36px", marginBottom: "16px" }}>🎯</div>
          <h2 style={{ fontSize: "clamp(26px,3vw,38px)", fontWeight: "800", color: text, marginBottom: "16px", letterSpacing: "-0.02em" }}>
            Take full control of your portfolio
          </h2>
          <p style={{ fontSize: "15px", color: textSm, marginBottom: "32px", lineHeight: "1.7" }}>
            Join project managers who use TrackPulse to see problems coming, act fast, and deliver on time.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={onSignup} style={{
              padding: "14px 32px",
              background: "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
              border: "none", borderRadius: "9px", color: "white",
              fontSize: "14px", fontWeight: "700", cursor: "pointer",
              boxShadow: "0 4px 20px rgba(91,108,249,0.35)",
            }}>
              Create free account →
            </button>
            <button onClick={onLogin} style={{
              padding: "14px 24px",
              background: "transparent", border: `1px solid ${border}`,
              borderRadius: "9px", color: textSm, fontSize: "14px", cursor: "pointer",
            }}>Already have an account</button>
          </div>
          <p style={{ marginTop: "20px", fontSize: "12px", color: textMuted }}>
            Demo credentials: <code style={{ background: isDark ? "#141926" : "#f1f5f9", padding: "2px 6px", borderRadius: "4px", color: accent }}>admin@prism.com</code> / <code style={{ background: isDark ? "#141926" : "#f1f5f9", padding: "2px 6px", borderRadius: "4px", color: accent }}>admin123</code>
          </p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: `1px solid ${border}`, padding: "24px 48px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "20px", height: "20px", background: "linear-gradient(135deg,#5b6cf9,#8b5cf6)", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "0.08em", color: text }}>TrackPulse</span>
        </div>
        <span style={{ fontSize: "12px", color: textMuted }}>Project Risk Intelligence & Smart Management</span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button onClick={toggleTheme} style={{
            background: "transparent", border: `1px solid ${border}`,
            borderRadius: "6px", padding: "5px 10px",
            fontSize: "11px", color: textMuted, cursor: "pointer",
            display: "flex", alignItems: "center", gap: "5px",
          }}>
            {isDark ? <SunIcon /> : <MoonIcon />}
            {isDark ? "Light mode" : "Dark mode"}
          </button>
        </div>
      </footer>
    </div>
  );
}

/* ── Dashboard Mockup ── */
function DashboardMockup({ C, isDark, barsVisible, mockTab, setMockTab }) {
  const { surface, border, text, textMuted, textSm, surfaceRaised, accent } = C;
  return (
    <div style={{
      borderRadius: "14px",
      border: `1px solid ${border}`,
      overflow: "hidden",
      boxShadow: isDark ? "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(91,108,249,0.1)" : "0 20px 60px rgba(0,0,0,0.12)",
      background: surface,
    }}>
      {/* Window chrome */}
      <div style={{ background: isDark ? "#0a0e18" : "#f8fafc", borderBottom: `1px solid ${border}`, padding: "10px 14px", display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{ display: "flex", gap: "5px" }}>
          {["#ef4444","#f59e0b","#22c55e"].map(c => <div key={c} style={{ width: "9px", height: "9px", borderRadius: "50%", background: c }} />)}
        </div>
        <div style={{ flex: 1, textAlign: "center" }}>
          <span style={{ fontSize: "11px", color: textMuted, fontWeight: "500" }}>TrackPulse — Portfolio Dashboard</span>
        </div>
      </div>

      <div style={{ display: "flex", height: "320px" }}>
        {/* Mini sidebar */}
        <div style={{ width: "44px", background: isDark ? "#0a0e18" : "#f1f5f9", borderRight: `1px solid ${border}`, display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 0", gap: "14px" }}>
          <div style={{ width: "24px", height: "24px", background: "linear-gradient(135deg,#5b6cf9,#8b5cf6)", borderRadius: "6px" }} />
          {["H","P","⚠","📊"].map((icon, i) => (
            <div key={i} style={{
              width: "28px", height: "28px", borderRadius: "6px",
              background: i === 0 ? "rgba(91,108,249,0.2)" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", color: i === 0 ? accent : textMuted,
            }}>{icon}</div>
          ))}
        </div>

        {/* Main area */}
        <div style={{ flex: 1, padding: "14px", overflow: "hidden" }}>
          {/* Live indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#22c55e", animation: "pulse-dot 2s ease-in-out infinite" }} />
            <span style={{ fontSize: "10px", color: textMuted }}>Live · Portfolio Health</span>
            <div style={{ marginLeft: "auto", display: "flex", gap: "4px" }}>
              {["Dashboard","Risk"].map(t => (
                <button key={t} onClick={() => setMockTab(t.toLowerCase())} style={{
                  padding: "2px 8px", borderRadius: "4px", fontSize: "9px",
                  background: mockTab === t.toLowerCase() ? accent : "transparent",
                  color: mockTab === t.toLowerCase() ? "white" : textMuted,
                  border: `1px solid ${mockTab === t.toLowerCase() ? accent : border}`,
                  cursor: "pointer",
                }}>{t}</button>
              ))}
            </div>
          </div>

          {mockTab === "dashboard" ? (
            <>
              {/* KPI chips */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "6px", marginBottom: "12px" }}>
                {[{ label: "Total", val: "4", color: accent }, { label: "At Risk", val: "2", color: "#f97316" }, { label: "Avg Prog", val: "54%", color: "#22c55e" }].map(kpi => (
                  <div key={kpi.label} style={{
                    background: surfaceRaised, border: `1px solid ${border}`,
                    borderRadius: "6px", padding: "8px 10px",
                  }}>
                    <div style={{ fontSize: "8px", color: textMuted, marginBottom: "3px" }}>{kpi.label}</div>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: kpi.color }}>{kpi.val}</div>
                  </div>
                ))}
              </div>

              {/* Project rows */}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {DEMO_PROJECTS.map((p, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "3px", height: "28px", borderRadius: "2px", background: HEALTH[p.health].color, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "10px", fontWeight: "500", color: text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                      <div style={{ height: "3px", background: border, borderRadius: "2px", marginTop: "4px" }}>
                        <div style={{
                          height: "3px", borderRadius: "2px",
                          background: HEALTH[p.health].color,
                          width: barsVisible ? p.progress + "%" : "0%",
                          transition: `width 0.8s ease ${i * 0.15}s`,
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: "10px", fontWeight: "600", color: HEALTH[p.health].color, flexShrink: 0 }}>{p.progress}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {DEMO_PROJECTS.map((p, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  background: surfaceRaised, border: `1px solid ${border}`,
                  borderRadius: "6px", padding: "8px 10px",
                }}>
                  <span style={{ fontSize: "10px", color: text }}>{p.name}</span>
                  <span style={{
                    fontSize: "9px", padding: "2px 7px", borderRadius: "3px",
                    background: HEALTH[p.health].bg, color: HEALTH[p.health].color, fontWeight: "600",
                  }}>{HEALTH[p.health].label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Feature Preview Panels ── */
function FeaturePreview({ feature, idx, C, isDark }) {
  const { surface, border, text, textMuted, textSm, surfaceRaised, accent } = C;
  const baseStyle = { padding: "28px" };

  if (idx === 0) return (
    <div style={baseStyle}>
      <div style={{ fontSize: "11px", fontWeight: "700", color: feature.color, letterSpacing: "0.08em", marginBottom: "16px" }}>RISK OVERVIEW — PORTFOLIO</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "20px" }}>
        {[{l:"Critical",v:"1",c:"#ef4444"},{l:"High",v:"2",c:"#f97316"},{l:"Medium",v:"3",c:"#f59e0b"},{l:"Low",v:"4",c:"#22c55e"}].map(item => (
          <div key={item.l} style={{ background: surfaceRaised, border: `1px solid ${border}`, borderRadius: "8px", padding: "12px", textAlign: "center" }}>
            <div style={{ fontSize: "22px", fontWeight: "800", color: item.c }}>{item.v}</div>
            <div style={{ fontSize: "10px", color: textMuted, marginTop: "3px" }}>{item.l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {DEMO_PROJECTS.slice(0,3).map((p,i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "12px",
            background: surfaceRaised, border: `1px solid ${border}`,
            borderRadius: "8px", padding: "10px 14px",
          }}>
            <div style={{ width: "4px", height: "32px", borderRadius: "2px", background: HEALTH[p.health].color, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: "12px", fontWeight: "500", color: text }}>{p.name}</div>
              <div style={{ fontSize: "10px", color: textMuted }}>{p.cat}</div>
            </div>
            <span style={{ fontSize: "10px", padding: "3px 8px", borderRadius: "4px", background: HEALTH[p.health].bg, color: HEALTH[p.health].color, fontWeight: "600" }}>
              {HEALTH[p.health].label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  if (idx === 1) return (
    <div style={baseStyle}>
      <div style={{ fontSize: "11px", fontWeight: "700", color: feature.color, letterSpacing: "0.08em", marginBottom: "16px" }}>AI ANALYSIS — CHENNAI METRO PHASE 3</div>
      <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
          <div>
            <div style={{ fontSize: "10px", color: textMuted }}>OVERALL HEALTH</div>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#ef4444" }}>At Risk</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "10px", color: textMuted }}>RISK SCORE</div>
            <div style={{ fontSize: "28px", fontWeight: "800", color: "#ef4444" }}>72</div>
          </div>
        </div>
        <p style={{ fontSize: "11px", color: textMuted, margin: 0, lineHeight: "1.6" }}>
          Project is 26% behind planned schedule. Budget utilisation at 84% with critical resource gaps identified.
        </p>
      </div>
      <div style={{ marginBottom: "12px" }}>
        <div style={{ fontSize: "10px", fontWeight: "700", color: textMuted, letterSpacing: "0.06em", marginBottom: "8px" }}>ROOT CAUSES IDENTIFIED</div>
        {["Resource Shortage — 8 positions unfilled since week 3","Procurement delay on structural steel (3-week lead time)","Regulatory approval pending for tunnel section 4B"].map((c,i) => (
          <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
            <span style={{ color: feature.color, flexShrink: 0, fontSize: "11px" }}>▸</span>
            <span style={{ fontSize: "11px", color: textSm, lineHeight: "1.5" }}>{c}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: "8px" }}>
        {[{p:"critical",a:"Hire 8 workers this week"},{p:"high",a:"Fast-track steel order"}].map((act,i) => (
          <div key={i} style={{
            flex: 1, background: surfaceRaised, border: `1px solid ${border}`, borderRadius: "8px", padding: "10px 12px",
          }}>
            <span style={{
              fontSize: "9px", padding: "2px 6px", borderRadius: "3px", fontWeight: "700",
              background: act.p === "critical" ? "rgba(239,68,68,0.2)" : "rgba(249,115,22,0.2)",
              color: act.p === "critical" ? "#ef4444" : "#f97316",
            }}>{act.p.toUpperCase()}</span>
            <p style={{ fontSize: "11px", color: text, marginTop: "6px", marginBottom: 0 }}>{act.a}</p>
          </div>
        ))}
      </div>
    </div>
  );

  if (idx === 2) return (
    <div style={baseStyle}>
      <div style={{ fontSize: "11px", fontWeight: "700", color: feature.color, letterSpacing: "0.08em", marginBottom: "16px" }}>WORKFORCE — JAIPUR HIGHWAY BRIDGE</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "8px", marginBottom: "16px" }}>
        {[{l:"Total",v:"48",c:text},{l:"Active",v:"43",c:"#22c55e"},{l:"On Leave",v:"5",c:"#f59e0b"},{l:"Est. Payroll",v:"₹2.1L",c:accent}].map(k => (
          <div key={k.l} style={{ background: surfaceRaised, border: `1px solid ${border}`, borderRadius: "8px", padding: "10px 12px" }}>
            <div style={{ fontSize: "8px", color: textMuted, marginBottom: "3px" }}>{k.l}</div>
            <div style={{ fontSize: "16px", fontWeight: "800", color: k.c }}>{k.v}</div>
          </div>
        ))}
      </div>
      <div style={{ background: surfaceRaised, border: `1px solid ${border}`, borderRadius: "8px", overflow: "hidden" }}>
        <div style={{ display: "grid", padding: "8px 12px", fontSize: "9px", fontWeight: "700", color: textMuted, letterSpacing: "0.06em", borderBottom: `1px solid ${border}`, gridTemplateColumns: "5rem 1fr 6rem 5rem 4rem" }}>
          <span>CODE</span><span>NAME</span><span>CATEGORY</span><span>SALARY</span><span>STATUS</span>
        </div>
        {[
          { code:"EMP-001",name:"Rajan Mehta",cat:"Engineer",sal:"₹45k/mo",status:"active"},
          { code:"EMP-002",name:"Priya Sharma",cat:"Supervisor",sal:"₹28k/mo",status:"active"},
          { code:"EMP-003",name:"Amol Patil",cat:"Skilled",sal:"₹650/d",status:"on-leave"},
        ].map((e,i) => (
          <div key={i} style={{ display: "grid", padding: "8px 12px", fontSize: "10px", borderBottom: i < 2 ? `1px solid ${border}` : "none", gridTemplateColumns: "5rem 1fr 6rem 5rem 4rem", alignItems: "center" }}>
            <span style={{ color: textMuted, fontFamily: "monospace", fontSize: "9px" }}>{e.code}</span>
            <span style={{ color: text, fontWeight: "500" }}>{e.name}</span>
            <span style={{ color: textMuted }}>{e.cat}</span>
            <span style={{ color: text }}>{e.sal}</span>
            <span style={{ color: e.status === "active" ? "#22c55e" : "#f59e0b", fontSize: "9px", textTransform: "capitalize" }}>{e.status}</span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={baseStyle}>
      <div style={{ fontSize: "11px", fontWeight: "700", color: feature.color, letterSpacing: "0.08em", marginBottom: "16px" }}>PORTFOLIO REPORT — Q2 2025</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "8px", marginBottom: "16px" }}>
        {[{l:"Projects",v:"9"},{l:"Total Budget",v:"$4.2M"},{l:"Avg Progress",v:"62%"}].map(k => (
          <div key={k.l} style={{ background: surfaceRaised, border: `1px solid ${border}`, borderRadius: "8px", padding: "10px 12px" }}>
            <div style={{ fontSize: "8px", color: textMuted, marginBottom: "3px" }}>{k.l}</div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: text }}>{k.v}</div>
          </div>
        ))}
      </div>
      {[{n:"Jaipur Highway",prog:72,budget:"$1.2M",used:"$0.9M"},{n:"Chennai Metro",prog:34,budget:"$2.1M",used:"$1.76M"},{n:"Solar Farm",prog:91,budget:"$0.9M",used:"$0.6M"}].map((p,i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 0", borderBottom: i < 2 ? `1px solid ${border}` : "none" }}>
          <span style={{ fontSize: "11px", color: text, flex: 1, fontWeight: "500" }}>{p.n}</span>
          <div style={{ width: "80px", height: "4px", background: border, borderRadius: "2px" }}>
            <div style={{ height: "4px", borderRadius: "2px", width: p.prog + "%", background: p.prog > 70 ? "#22c55e" : p.prog > 40 ? "#f59e0b" : "#ef4444" }} />
          </div>
          <span style={{ fontSize: "10px", color: textMuted, width: "30px", textAlign: "right" }}>{p.prog}%</span>
          <span style={{ fontSize: "10px", color: textMuted }}>{p.budget}</span>
        </div>
      ))}
      <div style={{ marginTop: "14px", textAlign: "right" }}>
        <button style={{
          padding: "7px 14px", background: "rgba(34,197,94,0.15)",
          border: "1px solid rgba(34,197,94,0.3)", borderRadius: "6px",
          color: "#22c55e", fontSize: "11px", fontWeight: "600", cursor: "pointer",
        }}>⬇ Export CSV</button>
      </div>
    </div>
  );
}

/* ── SVG Icons ── */
function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"/>
      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
    </svg>
  );
}

/* ── Inject keyframe styles ── */
function AnimatedStyles() {
  return (
    <style>{`
      @keyframes pulse-dot {
        0%,100%{opacity:1;transform:scale(1)}
        50%{opacity:.5;transform:scale(.8)}
      }
      .landing-card-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; }
      .landing-card-hover:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(0,0,0,0.25); }
    `}</style>
  );
}
