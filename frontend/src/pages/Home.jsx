import React from "react";
import { useNavigate } from "react-router-dom";

const ROLE_LABELS = {
  pm: "Project Manager", developer: "Developer",
  product_owner: "Product Owner", admin: "Administrator",
  govt: "Government Official", viewer: "Stakeholder",
};

export default function Home({ projects, user, isDark }) {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const bg       = isDark ? "#07090f"  : "#f1f5f9";
  const surface  = isDark ? "#0d1117"  : "#ffffff";
  const border   = isDark ? "#1e2537"  : "#e2e8f0";
  const text      = isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = isDark ? "#64748b" : "#64748b";
  const textSm    = isDark ? "#94a3b8" : "#475569";
  const accent    = isDark ? "#5b6cf9" : "#4f5fe8";
  const raised    = isDark ? "#141926" : "#f8fafc";

  const total        = projects.length;
  const critical     = projects.filter(p => p.progress < 30).length;
  const atRisk       = projects.filter(p => p.progress >= 30 && p.progress < 60).length;
  const onTrack      = projects.filter(p => p.progress >= 60 && p.progress < 85).length;
  const ahead        = projects.filter(p => p.progress >= 85).length;
  const overdue      = projects.filter(p => p.end_date && new Date(p.end_date) < new Date()).length;
  const avgProgress  = total > 0 ? (projects.reduce((a, b) => a + Number(b.progress), 0) / total).toFixed(1) : 0;
  const totalBudget  = projects.reduce((a, b) => a + Number(b.budget || 0), 0);
  const totalBudgetUsed = projects.reduce((a, b) => a + Number(b.budget_used || 0), 0);
  const totalWorkforceReq = projects.reduce((a, b) => a + Number(b.workforce_required || 0), 0);
  const totalWorkforceCur = projects.reduce((a, b) => a + Number(b.workforce_current || 0), 0);
  const recentProjects = [...projects].slice(0, 6);

  const getHealth = (p) => {
    if (p.progress < 30) return { color: "#f87171", bar: "#ef4444" };
    if (p.progress < 60) return { color: "#fb923c", bar: "#f97316" };
    if (p.progress < 85) return { color: "#4ade80", bar: "#22c55e" };
    return { color: "#a5b4fc", bar: "#5b6cf9" };
  };

  const firstName = (user?.name || "").split(" ")[0] || ROLE_LABELS[user?.role] || "there";
  const greeting  = (() => { const h = new Date().getHours(); return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening"; })();

  const K = { surface, border, text, textMuted, textSm, accent, raised };

  return (
    <div>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "20px", fontWeight: "700", color: text, marginBottom: "3px" }}>
            Good {greeting}, {firstName} 👋
          </h1>
          <p style={{ fontSize: "12px", color: textMuted }}>{today}</p>
        </div>
        <button onClick={() => navigate("/create")} style={{ padding: "9px 18px", background: "linear-gradient(135deg,#5b6cf9,#4f5fe8)", border: "none", borderRadius: "8px", color: "white", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
          + New Project
        </button>
      </div>

      {/* KPI ROW 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px", marginBottom: "10px" }}>
        <KpiCard {...K} label="Total Projects"   value={total}              sub={`${onTrack + ahead} on track`} subColor="#4ade80" icon="📁" accentColor={accent} />
        <KpiCard {...K} label="Critical / At Risk" value={critical + atRisk} sub={critical > 0 ? `${critical} need action` : "None critical"} subColor={critical > 0 ? "#f87171" : textMuted} icon="⚠️" accentColor="#ef4444" highlight={critical > 0} />
        <KpiCard {...K} label="Avg Progress"     value={`${avgProgress}%`}  sub="Across all projects" subColor={textMuted} icon="📈" accentColor={accent} progress={Number(avgProgress)} />
        <KpiCard {...K} label="Overdue"          value={overdue}            sub={overdue > 0 ? "Past deadline" : "All on schedule"} subColor={overdue > 0 ? "#f87171" : "#4ade80"} icon="🕐" accentColor={overdue > 0 ? "#ef4444" : "#22c55e"} />
      </div>

      {/* KPI ROW 2 */}
      {(totalBudget > 0 || totalWorkforceReq > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", marginBottom: "16px" }}>
          {totalBudget > 0 && (
            <KpiCard {...K} label="Total Budget" value={`$${fmtK(totalBudget)}`} sub={`$${fmtK(totalBudgetUsed)} used · ${totalBudget > 0 ? ((totalBudgetUsed / totalBudget) * 100).toFixed(0) : 0}%`} subColor={(totalBudgetUsed / totalBudget) > 0.9 ? "#f87171" : textMuted} icon="💰" accentColor="#f59e0b" progress={totalBudget > 0 ? (totalBudgetUsed / totalBudget) * 100 : 0} progressColor={totalBudget > 0 && (totalBudgetUsed / totalBudget) > 0.9 ? "#ef4444" : "#f59e0b"} />
          )}
          {totalWorkforceReq > 0 && (
            <KpiCard {...K} label="Workforce" value={`${totalWorkforceCur}/${totalWorkforceReq}`} sub={totalWorkforceCur < totalWorkforceReq ? `${totalWorkforceReq - totalWorkforceCur} open` : "Fully staffed"} subColor={totalWorkforceCur < totalWorkforceReq ? "#fb923c" : "#4ade80"} icon="👥" accentColor="#06b6d4" progress={totalWorkforceReq > 0 ? (totalWorkforceCur / totalWorkforceReq) * 100 : 0} progressColor={totalWorkforceCur >= totalWorkforceReq ? "#22c55e" : "#f97316"} />
          )}
          <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: "9px", padding: "16px 18px" }}>
            <p style={{ fontSize: "10px", fontWeight: "700", color: textMuted, letterSpacing: "0.06em", marginBottom: "12px" }}>QUICK ACTIONS</p>
            {[["→ Risk Analysis", "/risk", "#fb923c"], ["→ AI Recommendations", "/recommendations", "#a5b4fc"], ["→ View Reports", "/reports", "#4ade80"]].map(([label, path, color]) => (
              <button key={path} onClick={() => navigate(path)} style={{ display: "block", background: "transparent", border: "none", padding: "4px 0", color, fontSize: "12px", cursor: "pointer", textAlign: "left", fontWeight: "500" }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 260px", gap: "14px" }}>
        {/* Recent projects */}
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: "11px", padding: "18px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <h3 style={{ fontSize: "13px", fontWeight: "600", color: text }}>Recent Projects</h3>
            <button onClick={() => navigate("/projects")} style={{ background: "transparent", border: "none", color: accent, fontSize: "12px", cursor: "pointer" }}>View all →</button>
          </div>
          {recentProjects.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 16px" }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>📋</div>
              <p style={{ color: textMuted, fontSize: "13px", marginBottom: "12px" }}>No projects yet</p>
              <button onClick={() => navigate("/create")} style={{ padding: "8px 16px", background: accent, border: "none", borderRadius: "7px", color: "white", cursor: "pointer", fontSize: "12px" }}>Create first</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
              {recentProjects.map(p => {
                const h = getHealth(p);
                const over = p.end_date && new Date(p.end_date) < new Date();
                return (
                  <div key={p.id} onClick={() => navigate(`/projects/${p.id}`)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 10px", borderRadius: "7px", cursor: "pointer", transition: "background 0.12s" }}
                    onMouseEnter={e => e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.025)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: h.bar, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "12px", fontWeight: "500", color: text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {p.name}
                        {over && <span style={{ marginLeft: "6px", fontSize: "9px", padding: "1px 5px", borderRadius: "3px", background: "rgba(239,68,68,0.15)", color: "#f87171" }}>Overdue</span>}
                      </div>
                      <div style={{ fontSize: "10px", color: textMuted }}>
                        <span style={{ textTransform: "capitalize" }}>{p.category || "project"}</span>
                        {p.end_date && <span> · Due {p.end_date}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                      <div style={{ width: "56px", height: "3px", background: border, borderRadius: "2px" }}>
                        <div style={{ height: "3px", borderRadius: "2px", width: p.progress + "%", background: h.bar }} />
                      </div>
                      <span style={{ fontSize: "11px", fontWeight: "600", color: h.color, width: "30px", textAlign: "right" }}>{p.progress}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Portfolio health */}
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: "11px", padding: "18px 20px" }}>
          <h3 style={{ fontSize: "13px", fontWeight: "600", color: text, marginBottom: "14px" }}>Portfolio Health</h3>
          {total === 0 ? (
            <p style={{ color: textMuted, fontSize: "12px" }}>No data yet</p>
          ) : (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {[
                  { label: "Critical", count: critical, bar: "#ef4444" },
                  { label: "At Risk",  count: atRisk,   bar: "#f97316" },
                  { label: "On Track", count: onTrack,  bar: "#22c55e" },
                  { label: "Ahead",    count: ahead,    bar: "#5b6cf9" },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ fontSize: "11px", color: textSm }}>{item.label}</span>
                      <span style={{ fontSize: "11px", color: textMuted }}>{item.count} ({total > 0 ? ((item.count / total) * 100).toFixed(0) : 0}%)</span>
                    </div>
                    <div style={{ width: "100%", height: "4px", background: border, borderRadius: "2px" }}>
                      <div style={{ height: "4px", borderRadius: "2px", background: item.bar, width: total > 0 ? `${(item.count / total) * 100}%` : "0%", transition: "width 0.4s" }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "16px", paddingTop: "14px", borderTop: `1px solid ${border}`, textAlign: "center" }}>
                <div style={{ fontSize: "26px", fontWeight: "800", color: text }}>{avgProgress}%</div>
                <div style={{ fontSize: "10px", color: textMuted, marginTop: "2px" }}>Average Completion</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ surface, border, text, textMuted, accent, label, value, sub, subColor, icon, accentColor, highlight, progress, progressColor }) {
  return (
    <div style={{
      background: surface,
      border: `1px solid ${highlight ? "rgba(239,68,68,0.35)" : border}`,
      borderRadius: "9px", padding: "16px 18px", position: "relative", overflow: "hidden",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
        <p style={{ fontSize: "10px", fontWeight: "700", color: textMuted, letterSpacing: "0.06em" }}>{label.toUpperCase()}</p>
        <span style={{ fontSize: "16px", opacity: 0.7 }}>{icon}</span>
      </div>
      <div style={{ fontSize: "24px", fontWeight: "800", color: text, marginBottom: "3px" }}>{value}</div>
      {progress !== undefined && (
        <div style={{ width: "100%", height: "2px", background: border, borderRadius: "1px", marginBottom: "5px" }}>
          <div style={{ height: "2px", borderRadius: "1px", width: `${Math.min(100, progress)}%`, background: progressColor || accentColor }} />
        </div>
      )}
      {sub && <p style={{ fontSize: "10px", color: subColor || textMuted }}>{sub}</p>}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg,${accentColor}60,transparent)` }} />
    </div>
  );
}

function fmtK(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return n.toLocaleString();
}
