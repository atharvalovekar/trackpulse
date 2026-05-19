import React from "react";
import { useNavigate } from "react-router-dom";

const ROLE_LABELS = {
  pm: "Project Manager",
  developer: "Developer",
  product_owner: "Product Owner",
  admin: "Administrator",
  govt: "Government Official",
  viewer: "Stakeholder",
};

export default function Home({ projects, user }) {
  const navigate = useNavigate();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const total = projects.length;
  const critical = projects.filter(p => p.progress < 30).length;
  const atRisk = projects.filter(p => p.progress >= 30 && p.progress < 60).length;
  const onTrack = projects.filter(p => p.progress >= 60 && p.progress < 85).length;
  const ahead = projects.filter(p => p.progress >= 85).length;
  const overdue = projects.filter(p => p.end_date && new Date(p.end_date) < new Date()).length;
  const avgProgress = total > 0 ? (projects.reduce((a, b) => a + Number(b.progress), 0) / total).toFixed(1) : 0;
  const totalBudget = projects.reduce((a, b) => a + Number(b.budget || 0), 0);
  const totalBudgetUsed = projects.reduce((a, b) => a + Number(b.budget_used || 0), 0);
  const totalWorkforceReq = projects.reduce((a, b) => a + Number(b.workforce_required || 0), 0);
  const totalWorkforceCur = projects.reduce((a, b) => a + Number(b.workforce_current || 0), 0);
  const recentProjects = [...projects].slice(0, 6);

  const getHealth = (p) => {
    if (p.progress < 30) return { label: "Critical", color: "#f87171", bg: "rgba(239,68,68,0.1)" };
    if (p.progress < 60) return { label: "At Risk", color: "#fb923c", bg: "rgba(249,115,22,0.1)" };
    if (p.progress < 85) return { label: "On Track", color: "#4ade80", bg: "rgba(34,197,94,0.1)" };
    return { label: "Ahead", color: "#818cf8", bg: "rgba(91,108,249,0.1)" };
  };

  const firstName = (user?.name || "").split(" ")[0] || ROLE_LABELS[user?.role] || "there";

  return (
    <div>
      {/* PAGE HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>
            Good {getGreeting()}, {firstName} 👋
          </h1>
          <p style={{ fontSize: "13px", color: "#64748b" }}>{today}</p>
        </div>
        <button
          onClick={() => navigate("/create")}
          style={{
            padding: "9px 18px",
            background: "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
            border: "none", borderRadius: "8px", color: "white",
            fontSize: "13px", fontWeight: "600", cursor: "pointer",
          }}
        >
          + New Project
        </button>
      </div>

      {/* KPI CARDS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "20px" }}>
        <KpiCard
          label="Total Projects"
          value={total}
          sub={`${onTrack + ahead} on track`}
          subColor="#4ade80"
          icon="📁"
          accent="#5b6cf9"
        />
        <KpiCard
          label="Critical / At Risk"
          value={critical + atRisk}
          sub={critical > 0 ? `${critical} need immediate action` : "None critical"}
          subColor={critical > 0 ? "#f87171" : "#64748b"}
          icon="⚠️"
          accent="#ef4444"
          highlight={critical > 0}
        />
        <KpiCard
          label="Avg Progress"
          value={`${avgProgress}%`}
          sub="Across all projects"
          subColor="#94a3b8"
          icon="📈"
          accent="#5b6cf9"
          progress={Number(avgProgress)}
        />
        <KpiCard
          label="Overdue"
          value={overdue}
          sub={overdue > 0 ? "Past deadline" : "All on schedule"}
          subColor={overdue > 0 ? "#f87171" : "#4ade80"}
          icon="🕐"
          accent={overdue > 0 ? "#ef4444" : "#22c55e"}
        />
      </div>

      {/* SECONDARY CARDS */}
      {(totalBudget > 0 || totalWorkforceReq > 0) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "20px" }}>
          {totalBudget > 0 && (
            <KpiCard
              label="Total Budget"
              value={`$${formatK(totalBudget)}`}
              sub={`$${formatK(totalBudgetUsed)} used · ${totalBudget > 0 ? ((totalBudgetUsed / totalBudget) * 100).toFixed(0) : 0}%`}
              subColor={totalBudget > 0 && (totalBudgetUsed / totalBudget) > 0.9 ? "#f87171" : "#94a3b8"}
              icon="💰"
              accent="#f59e0b"
              progress={totalBudget > 0 ? (totalBudgetUsed / totalBudget) * 100 : 0}
              progressColor={totalBudget > 0 && (totalBudgetUsed / totalBudget) > 0.9 ? "#ef4444" : "#f59e0b"}
            />
          )}
          {totalWorkforceReq > 0 && (
            <KpiCard
              label="Workforce"
              value={`${totalWorkforceCur}/${totalWorkforceReq}`}
              sub={totalWorkforceCur < totalWorkforceReq ? `${totalWorkforceReq - totalWorkforceCur} positions open` : "Fully staffed"}
              subColor={totalWorkforceCur < totalWorkforceReq ? "#fb923c" : "#4ade80"}
              icon="👥"
              accent="#06b6d4"
              progress={totalWorkforceReq > 0 ? (totalWorkforceCur / totalWorkforceReq) * 100 : 0}
              progressColor={totalWorkforceCur >= totalWorkforceReq ? "#22c55e" : "#f97316"}
            />
          )}
          <div style={{
            background: "#0d1117",
            border: "1px solid #1e2537",
            borderRadius: "10px",
            padding: "18px 20px",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}>
            <p style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", letterSpacing: "0.06em" }}>QUICK ACTIONS</p>
            {[
              { label: "→ Risk Analysis", path: "/risk", color: "#fb923c" },
              { label: "→ AI Recommendations", path: "/recommendations", color: "#818cf8" },
              { label: "→ View Reports", path: "/reports", color: "#4ade80" },
            ].map(a => (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                style={{
                  background: "transparent", border: "none", padding: 0,
                  color: a.color, fontSize: "13px", cursor: "pointer",
                  textAlign: "left", fontWeight: "500",
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MAIN GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "16px" }}>
        {/* RECENT PROJECTS */}
        <div style={{ background: "#0d1117", border: "1px solid #1e2537", borderRadius: "12px", padding: "20px 22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#e2e8f0" }}>Recent Projects</h3>
            <button
              onClick={() => navigate("/projects")}
              style={{ background: "transparent", border: "none", color: "#5b6cf9", fontSize: "12px", cursor: "pointer" }}
            >
              View all →
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 20px" }}>
              <div style={{ fontSize: "28px", marginBottom: "10px" }}>📋</div>
              <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "14px" }}>No projects yet</p>
              <button onClick={() => navigate("/create")} style={{ padding: "8px 16px", background: "#5b6cf9", border: "none", borderRadius: "7px", color: "white", cursor: "pointer", fontSize: "13px" }}>
                Create first project
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              {recentProjects.map(p => {
                const h = getHealth(p);
                const overdue = p.end_date && new Date(p.end_date) < new Date();
                return (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/projects/${p.id}`)}
                    style={{
                      display: "flex", alignItems: "center", gap: "12px",
                      padding: "10px 12px", borderRadius: "8px",
                      cursor: "pointer", transition: "background 0.12s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    <div style={{
                      width: "6px", height: "6px", borderRadius: "50%",
                      background: p.progress < 30 ? "#ef4444" : p.progress < 60 ? "#f97316" : p.progress < 85 ? "#22c55e" : "#5b6cf9",
                      flexShrink: 0,
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span style={{ fontSize: "13px", fontWeight: "500", color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {p.name}
                        </span>
                        {overdue && (
                          <span style={{ fontSize: "10px", padding: "1px 6px", borderRadius: "3px", background: "rgba(239,68,68,0.15)", color: "#f87171", flexShrink: 0 }}>
                            Overdue
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>
                        <span style={{ textTransform: "capitalize" }}>{p.category || "project"}</span>
                        {p.end_date && <span> · Due {p.end_date}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
                      <div style={{ width: "60px", height: "3px", background: "#1e2537", borderRadius: "2px" }}>
                        <div style={{
                          height: "3px", borderRadius: "2px",
                          width: p.progress + "%",
                          background: p.progress < 30 ? "#ef4444" : p.progress < 60 ? "#f97316" : "#22c55e",
                        }} />
                      </div>
                      <span style={{ fontSize: "12px", fontWeight: "600", color: h.color, width: "32px", textAlign: "right" }}>
                        {p.progress}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* PORTFOLIO HEALTH */}
        <div style={{ background: "#0d1117", border: "1px solid #1e2537", borderRadius: "12px", padding: "20px 22px" }}>
          <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#e2e8f0", marginBottom: "16px" }}>Portfolio Health</h3>

          {total === 0 ? (
            <p style={{ color: "#64748b", fontSize: "13px" }}>No data yet</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {[
                { label: "Critical", count: critical, color: "#ef4444", bg: "#ef4444" },
                { label: "At Risk", count: atRisk, color: "#f97316", bg: "#f97316" },
                { label: "On Track", count: onTrack, color: "#22c55e", bg: "#22c55e" },
                { label: "Ahead", count: ahead, color: "#5b6cf9", bg: "#5b6cf9" },
              ].map(item => (
                <div key={item.label}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
                    <span style={{ fontSize: "12px", color: "#94a3b8" }}>{item.label}</span>
                    <span style={{ fontSize: "12px", color: "#64748b" }}>
                      {item.count} ({total > 0 ? ((item.count / total) * 100).toFixed(0) : 0}%)
                    </span>
                  </div>
                  <div style={{ width: "100%", height: "5px", background: "#1e2537", borderRadius: "3px" }}>
                    <div style={{
                      height: "5px",
                      borderRadius: "3px",
                      background: item.bg,
                      width: total > 0 ? `${(item.count / total) * 100}%` : "0%",
                      transition: "width 0.3s",
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {total > 0 && (
            <div style={{
              marginTop: "20px",
              paddingTop: "16px",
              borderTop: "1px solid #1e2537",
            }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "28px", fontWeight: "800", color: "#e2e8f0" }}>{avgProgress}%</div>
                <div style={{ fontSize: "11px", color: "#64748b", marginTop: "2px" }}>Average Completion</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, subColor, icon, accent, highlight, progress, progressColor }) {
  return (
    <div style={{
      background: "#0d1117",
      border: `1px solid ${highlight ? "rgba(239,68,68,0.3)" : "#1e2537"}`,
      borderRadius: "10px",
      padding: "18px 20px",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
        <p style={{ fontSize: "11px", fontWeight: "600", color: "#64748b", letterSpacing: "0.06em" }}>{label.toUpperCase()}</p>
        <span style={{ fontSize: "18px", opacity: 0.7 }}>{icon}</span>
      </div>
      <div style={{ fontSize: "26px", fontWeight: "800", color: "#e2e8f0", marginBottom: "4px" }}>{value}</div>
      {progress !== undefined && (
        <div style={{ width: "100%", height: "3px", background: "#1e2537", borderRadius: "2px", marginBottom: "6px" }}>
          <div style={{
            height: "3px", borderRadius: "2px",
            width: `${Math.min(100, progress)}%`,
            background: progressColor || accent,
          }} />
        </div>
      )}
      {sub && <p style={{ fontSize: "11px", color: subColor || "#64748b" }}>{sub}</p>}
      {/* Subtle accent glow */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: "2px",
        background: `linear-gradient(90deg, ${accent}60, transparent)`,
      }} />
    </div>
  );
}

function formatK(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(0) + "K";
  return n.toLocaleString();
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
