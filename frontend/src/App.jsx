import React, { useEffect, useState } from "react";
import Login from "./Login";
import Signup from "./Signup";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import Risk from "./pages/Risk";
import Reports from "./pages/Reports";
import Recommendations from "./pages/Recommendations";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";
import Home from "./pages/Home";
import CreateProject from "./pages/CreateProject";
import ProjectDetail from "./pages/ProjectDetail";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ROLE_LABELS = {
  pm: "Project Manager",
  developer: "Developer",
  product_owner: "Product Owner",
  admin: "Admin",
  govt: "Govt Official",
  viewer: "Stakeholder",
};

/* SVG Icons */
const Icon = {
  Home: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
    </svg>
  ),
  Folder: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
    </svg>
  ),
  Alert: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  BarChart: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ),
  Zap: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/>
    </svg>
  ),
  Bell: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  ),
  Settings: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  ),
  Logout: () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/>
    </svg>
  ),
};

const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: "Home" },
  { path: "/create", label: "New Project", icon: "Plus" },
  { path: "/projects", label: "Projects", icon: "Folder" },
  { path: "/risk", label: "Risk Analysis", icon: "Alert" },
  { path: "/reports", label: "Reports", icon: "BarChart" },
  { path: "/recommendations", label: "AI Insights", icon: "Zap" },
  { path: "/notifications", label: "Notifications", icon: "Bell", badge: true },
  { path: "/settings", label: "Settings", icon: "Settings" },
];

export default function App() {
  const [projects, setProjects] = useState([]);
  const [user, setUser] = useState(null);
  const [showSignup, setShowSignup] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch (_) {}
    }
  }, []);

  const loadProjects = () => {
    if (!user?.id) return;
    fetch(`${API}/projects/${user.id}`)
      .then(r => r.json())
      .then(data => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]));
  };

  const loadUnread = () => {
    if (!user?.id) return;
    fetch(`${API}/notifications/${user.id}`)
      .then(r => r.json())
      .then(data => {
        const arr = Array.isArray(data) ? data : [];
        setUnreadCount(arr.filter(n => !n.is_read).length);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (user) { loadProjects(); loadUnread(); }
  }, [user]);

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setProjects([]);
  };

  const handleSetUser = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  if (!user) {
    return showSignup
      ? <Signup setUser={handleSetUser} goLogin={() => setShowSignup(false)} />
      : <Login setUser={handleSetUser} goSignup={() => setShowSignup(true)} />;
  }

  const initials = (user.name || user.email || "U").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div style={{ display: "flex", height: "100vh", background: "#07090f", color: "#e2e8f0", overflow: "hidden" }}>
      {/* SIDEBAR */}
      <div style={{
        width: "232px",
        background: "#0d1117",
        borderRight: "1px solid #1e2537",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}>
        {/* Brand */}
        <div style={{ padding: "20px 18px 18px", borderBottom: "1px solid #1e2537" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "32px", height: "32px",
              background: "linear-gradient(135deg, #5b6cf9, #8b5cf6)",
              borderRadius: "8px",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "14px", fontWeight: "800", letterSpacing: "0.1em", color: "#e2e8f0" }}>PRISM</div>
              <div style={{ fontSize: "9px", color: "#475569", letterSpacing: "0.04em", marginTop: "1px" }}>Project Intelligence</div>
            </div>
          </div>
        </div>

        {/* User profile */}
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #161c2c" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "34px", height: "34px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #5b6cf9, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "12px", fontWeight: "700", color: "white",
              flexShrink: 0,
            }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "13px", fontWeight: "600", color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name || user.email}
              </div>
              <div style={{ fontSize: "11px", color: "#64748b", marginTop: "1px" }}>
                {ROLE_LABELS[user.role] || user.role}
              </div>
            </div>
          </div>
          {user.org_name && (
            <div style={{
              marginTop: "8px",
              padding: "4px 8px",
              background: "rgba(91,108,249,0.08)",
              border: "1px solid rgba(91,108,249,0.15)",
              borderRadius: "5px",
              fontSize: "11px",
              color: "#7c8fb5",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {user.org_name}
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "10px 10px", overflowY: "auto" }}>
          <div style={{ fontSize: "10px", fontWeight: "600", color: "#334155", letterSpacing: "0.08em", padding: "6px 8px 4px", marginBottom: "2px" }}>
            NAVIGATION
          </div>
          {NAV_ITEMS.map(item => {
            const IconComp = Icon[item.icon];
            const active = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "8px 10px",
                  borderRadius: "7px",
                  marginBottom: "2px",
                  textDecoration: "none",
                  color: active ? "#e2e8f0" : "#64748b",
                  background: active ? "rgba(91,108,249,0.15)" : "transparent",
                  transition: "all 0.12s",
                }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#94a3b8"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748b"; } }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                  <span style={{ color: active ? "#5b6cf9" : "currentColor", display: "flex" }}>
                    <IconComp />
                  </span>
                  <span style={{ fontSize: "13px", fontWeight: active ? "600" : "400" }}>
                    {item.label}
                  </span>
                </div>
                {item.badge && unreadCount > 0 && (
                  <span style={{
                    background: "#ef4444",
                    color: "white",
                    fontSize: "10px",
                    fontWeight: "700",
                    borderRadius: "10px",
                    padding: "1px 6px",
                    minWidth: "18px",
                    textAlign: "center",
                  }}>
                    {unreadCount}
                  </span>
                )}
                {active && (
                  <div style={{
                    width: "3px", height: "16px",
                    background: "#5b6cf9",
                    borderRadius: "2px",
                  }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sign out */}
        <div style={{ padding: "12px 10px", borderTop: "1px solid #161c2c" }}>
          <button
            onClick={logout}
            style={{
              width: "100%",
              padding: "9px 10px",
              background: "transparent",
              border: "1px solid #1e2537",
              borderRadius: "7px",
              color: "#64748b",
              fontSize: "13px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "all 0.12s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#ef4444"; e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.05)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e2537"; e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "transparent"; }}
          >
            <Icon.Logout />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, overflowY: "auto", background: "#07090f" }}>
        {/* Top bar */}
        <div style={{
          height: "52px",
          background: "rgba(13,17,23,0.8)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid #1e2537",
          display: "flex",
          alignItems: "center",
          padding: "0 32px",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}>
          <div style={{ flex: 1, fontSize: "13px", color: "#475569" }}>
            {NAV_ITEMS.find(n => location.pathname === n.path || (n.path !== "/" && location.pathname.startsWith(n.path)))?.label || "PRISM"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ fontSize: "12px", color: "#475569" }}>{user.org_name || "My Workspace"}</div>
            <div style={{
              width: "28px", height: "28px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #5b6cf9, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", fontWeight: "700", color: "white",
            }}>
              {initials}
            </div>
          </div>
        </div>

        <div style={{ padding: "32px" }}>
          <Routes>
            <Route path="/" element={<Home projects={projects} user={user} />} />
            <Route path="/create" element={<CreateProject user={user} refresh={loadProjects} />} />
            <Route path="/projects" element={<ProjectsList projects={projects} navigate={navigate} loadProjects={loadProjects} />} />
            <Route path="/projects/:id" element={<ProjectDetail user={user} refresh={loadProjects} />} />
            <Route path="/risk" element={<Risk projects={projects} />} />
            <Route path="/recommendations" element={<Recommendations projects={projects} user={user} />} />
            <Route path="/reports" element={<Reports projects={projects} />} />
            <Route path="/notifications" element={<Notifications user={user} onRead={loadUnread} />} />
            <Route path="/settings" element={<Settings user={user} setUser={handleSetUser} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

const healthConfig = {
  critical: { label: "Critical", bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", color: "#fca5a5" },
  at_risk:  { label: "At Risk",  bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.3)", color: "#fdba74" },
  on_track: { label: "On Track", bg: "rgba(34,197,94,0.10)",  border: "rgba(34,197,94,0.25)", color: "#86efac" },
  ahead:    { label: "Ahead",    bg: "rgba(91,108,249,0.12)", border: "rgba(91,108,249,0.3)", color: "#a5b4fc" },
};

function getHealth(p) {
  if (p.progress < 30) return healthConfig.critical;
  if (p.progress < 60) return healthConfig.at_risk;
  if (p.progress < 85) return healthConfig.on_track;
  return healthConfig.ahead;
}

function ProjectsList({ projects, navigate, loadProjects }) {
  const [deleting, setDeleting] = useState(null);

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    setDeleting(id);
    await fetch(`${API}/projects/${id}`, { method: "DELETE" });
    loadProjects();
    setDeleting(null);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" }}>
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>Projects</h1>
          <p style={{ fontSize: "13px", color: "#64748b" }}>{projects.length} project{projects.length !== 1 ? "s" : ""} in your portfolio</p>
        </div>
        <button
          onClick={() => navigate("/create")}
          style={{
            padding: "9px 18px",
            background: "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
            border: "none",
            borderRadius: "8px",
            color: "white",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          + New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div style={{
          background: "#0d1117", border: "1px solid #1e2537", borderRadius: "12px",
          padding: "60px 32px", textAlign: "center",
        }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>📋</div>
          <p style={{ color: "#64748b", fontSize: "15px", marginBottom: "16px" }}>No projects yet</p>
          <button onClick={() => navigate("/create")} style={{ padding: "9px 18px", background: "#5b6cf9", border: "none", borderRadius: "8px", color: "white", cursor: "pointer", fontSize: "13px" }}>
            Create your first project
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {projects.map(p => {
            const h = getHealth(p);
            const overdue = p.end_date && new Date(p.end_date) < new Date();
            return (
              <div
                key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                style={{
                  background: "#0d1117",
                  border: "1px solid #1e2537",
                  borderRadius: "10px",
                  padding: "16px 20px",
                  cursor: "pointer",
                  transition: "border-color 0.15s",
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = "#5b6cf9"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#1e2537"}
              >
                {/* Project color dot */}
                <div style={{
                  width: "8px", height: "40px",
                  borderRadius: "4px",
                  background: p.progress < 30 ? "#ef4444" : p.progress < 60 ? "#f97316" : p.progress < 85 ? "#22c55e" : "#5b6cf9",
                  flexShrink: 0,
                }} />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                    <h3 style={{ fontSize: "14px", fontWeight: "600", color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {p.name}
                    </h3>
                    <span style={{
                      fontSize: "11px", padding: "2px 8px", borderRadius: "4px",
                      background: h.bg, border: `1px solid ${h.border}`, color: h.color,
                      flexShrink: 0,
                    }}>
                      {h.label}
                    </span>
                    {overdue && (
                      <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "4px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5", flexShrink: 0 }}>
                        Overdue
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#64748b" }}>
                    {p.category && <span style={{ textTransform: "capitalize" }}>{p.category}</span>}
                    {p.end_date && <span>Due {p.end_date}</span>}
                    {p.budget > 0 && <span>${Number(p.budget).toLocaleString()} budget</span>}
                    {p.workforce_required > 0 && <span>{p.workforce_current}/{p.workforce_required} team</span>}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "16px", flexShrink: 0 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "18px", fontWeight: "700", color: "#e2e8f0" }}>{p.progress}%</div>
                    <div style={{ width: "80px", height: "4px", background: "#1e2537", borderRadius: "2px", marginTop: "4px" }}>
                      <div style={{
                        height: "4px",
                        borderRadius: "2px",
                        width: p.progress + "%",
                        background: p.progress < 30 ? "#ef4444" : p.progress < 60 ? "#f97316" : "#22c55e",
                      }} />
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); deleteProject(p.id); }}
                    disabled={deleting === p.id}
                    style={{
                      background: "transparent", border: "none", color: "#475569",
                      cursor: "pointer", padding: "4px", fontSize: "16px",
                      transition: "color 0.1s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                    onMouseLeave={e => e.currentTarget.style.color = "#475569"}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
