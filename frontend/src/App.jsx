import React, { useEffect, useState } from "react";
import Landing from "./Landing";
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
import "./style.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const ROLE_LABELS = {
  pm: "Project Manager",
  developer: "Developer",
  product_owner: "Product Owner",
  admin: "Admin",
  govt: "Govt Official",
  viewer: "Stakeholder",
};

/* ── SVG Icons ── */
const Icons = {
  Home:     () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>,
  Plus:     () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
  Folder:   () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>,
  Alert:    () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  BarChart: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
  Zap:      () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13,2 3,14 12,14 11,22 21,10 12,10 13,2"/></svg>,
  Bell:     () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
  Cog:      () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
  Logout:   () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Sun:      () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  Moon:     () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>,
};

const NAV_ITEMS = [
  { path: "/",              label: "Dashboard",     icon: "Home"     },
  { path: "/create",        label: "New Project",   icon: "Plus"     },
  { path: "/projects",      label: "Projects",      icon: "Folder"   },
  { path: "/risk",          label: "Risk Analysis", icon: "Alert"    },
  { path: "/reports",       label: "Reports",       icon: "BarChart" },
  { path: "/recommendations",label: "AI Insights",  icon: "Zap"      },
  { path: "/notifications", label: "Notifications", icon: "Bell",  badge: true },
  { path: "/settings",      label: "Settings",      icon: "Cog"      },
];

export default function App() {
  const [projects, setProjects]   = useState([]);
  const [user, setUser]           = useState(null);
  const [screen, setScreen]       = useState("landing"); // "landing" | "login" | "signup"
  const [unreadCount, setUnreadCount] = useState(0);

  /* ── Theme ── */
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("prism-theme");
    return stored ? stored === "dark" : true;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem("prism-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark(d => !d);

  /* ── Auth ── */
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
    setScreen("landing");
  };

  const handleSetUser = (u) => {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u);
  };

  /* Theme-based colors */
  const bg       = isDark ? "#07090f"  : "#f1f5f9";
  const surface  = isDark ? "#0d1117"  : "#ffffff";
  const border   = isDark ? "#1e2537"  : "#e2e8f0";
  const text      = isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = isDark ? "#64748b" : "#64748b";
  const textSm    = isDark ? "#94a3b8" : "#475569";
  const accent    = isDark ? "#5b6cf9" : "#4f5fe8";

  /* ── Unauthenticated screens ── */
  if (!user) {
    if (screen === "landing") return (
      <Landing
        onLogin={() => setScreen("login")}
        onSignup={() => setScreen("signup")}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    );
    if (screen === "signup") return (
      <Signup
        setUser={handleSetUser}
        goLogin={() => setScreen("login")}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    );
    return (
      <Login
        setUser={handleSetUser}
        goSignup={() => setScreen("signup")}
        goLanding={() => setScreen("landing")}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />
    );
  }

  const initials = (user.name || user.email || "U").split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div style={{ display: "flex", height: "100vh", background: bg, color: text, overflow: "hidden" }}>

      {/* ── SIDEBAR ── */}
      <div style={{
        width: "220px",
        background: surface,
        borderRight: `1px solid ${border}`,
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        transition: "background 0.2s, border-color 0.2s",
      }}>
        {/* Brand */}
        <div style={{ padding: "18px 16px 16px", borderBottom: `1px solid ${border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <div style={{
              width: "30px", height: "30px",
              background: "linear-gradient(135deg, #5b6cf9, #8b5cf6)",
              borderRadius: "7px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "800", letterSpacing: "0.1em", color: text }}>TrackPulse</div>
              <div style={{ fontSize: "9px", color: textMuted, marginTop: "1px" }}>Project Intelligence</div>
            </div>
          </div>
        </div>

        {/* User profile */}
        <div style={{ padding: "12px 14px", borderBottom: `1px solid ${isDark ? "#161c2c" : "#f1f5f9"}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <div style={{
              width: "32px", height: "32px", borderRadius: "50%",
              background: "linear-gradient(135deg, #5b6cf9, #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", fontWeight: "700", color: "white", flexShrink: 0,
            }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: "12px", fontWeight: "600", color: text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.name || user.email}
              </div>
              <div style={{ fontSize: "10px", color: textMuted }}>{ROLE_LABELS[user.role] || user.role}</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "8px 8px", overflowY: "auto" }}>
          <NavSection label="MAIN" />
          {NAV_ITEMS.map(item => <NavItem key={item.path} item={item} unreadCount={unreadCount} isDark={isDark} surface={surface} border={border} text={text} textMuted={textMuted} accent={accent} />)}
        </nav>

        {/* Bottom: theme toggle + sign out */}
        <div style={{ padding: "10px 8px", borderTop: `1px solid ${isDark ? "#161c2c" : "#f1f5f9"}` }}>
          <button
            onClick={toggleTheme}
            style={{
              width: "100%", marginBottom: "6px",
              padding: "8px 10px",
              background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)",
              border: `1px solid ${border}`,
              borderRadius: "7px", color: textMuted, fontSize: "12px",
              cursor: "pointer", display: "flex", alignItems: "center", gap: "8px",
            }}
          >
            {isDark ? <Icons.Sun /> : <Icons.Moon />}
            <span>{isDark ? "Light mode" : "Dark mode"}</span>
          </button>
          <button
            onClick={logout}
            style={{
              width: "100%",
              padding: "8px 10px",
              background: "transparent",
              border: `1px solid ${border}`,
              borderRadius: "7px", color: textMuted, fontSize: "12px",
              cursor: "pointer", display: "flex", alignItems: "center", gap: "8px",
              transition: "all 0.12s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#ef4444"; e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.05)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = border; e.currentTarget.style.color = textMuted; e.currentTarget.style.background = "transparent"; }}
          >
            <Icons.Logout />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, overflowY: "auto", background: bg }}>
        {/* Top bar */}
        <AppTopBar isDark={isDark} surface={surface} border={border} text={text} textMuted={textMuted} accent={accent} user={user} initials={initials} toggleTheme={toggleTheme} />

        <div style={{ padding: "28px 32px" }}>
          <Routes>
            <Route path="/"              element={<Home projects={projects} user={user} isDark={isDark} />} />
            <Route path="/create"        element={<CreateProject user={user} refresh={loadProjects} isDark={isDark} />} />
            <Route path="/projects"      element={<ProjectsListWrapper projects={projects} loadProjects={loadProjects} isDark={isDark} surface={surface} border={border} text={text} textMuted={textMuted} accent={accent} />} />
            <Route path="/projects/:id"  element={<ProjectDetail user={user} refresh={loadProjects} />} />
            <Route path="/risk"          element={<Risk projects={projects} />} />
            <Route path="/recommendations" element={<Recommendations projects={projects} user={user} />} />
            <Route path="/reports"       element={<Reports projects={projects} />} />
            <Route path="/notifications" element={<Notifications user={user} onRead={loadUnread} isDark={isDark} />} />
            <Route path="/settings"      element={<Settings user={user} setUser={handleSetUser} isDark={isDark} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function ProjectsListWrapper(props) {
  const navigate = useNavigate();
  return <ProjectsList {...props} navigate={navigate} />;
}

function NavSection({ label }) {
  return (
    <div style={{ fontSize: "9px", fontWeight: "700", color: "#334155", letterSpacing: "0.1em", padding: "6px 8px 3px" }}>
      {label}
    </div>
  );
}

function NavItem({ item, unreadCount, isDark, surface, border, text, textMuted, accent }) {
  const location = useLocation();
  const IconComp = Icons[item.icon];
  const active = location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(item.path));

  return (
    <Link
      to={item.path}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "7px 10px", borderRadius: "7px", marginBottom: "1px",
        textDecoration: "none",
        color: active ? text : textMuted,
        background: active ? (isDark ? "rgba(91,108,249,0.14)" : "rgba(79,95,232,0.1)") : "transparent",
        transition: "all 0.12s",
      }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"; e.currentTarget.style.color = text; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = textMuted; } }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ color: active ? accent : "currentColor", display: "flex" }}><IconComp /></span>
        <span style={{ fontSize: "12px", fontWeight: active ? "600" : "400" }}>{item.label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        {item.badge && unreadCount > 0 && (
          <span style={{
            background: "#ef4444", color: "white",
            fontSize: "9px", fontWeight: "700",
            borderRadius: "8px", padding: "1px 5px", minWidth: "16px", textAlign: "center",
          }}>{unreadCount}</span>
        )}
        {active && <div style={{ width: "3px", height: "14px", background: accent, borderRadius: "2px" }} />}
      </div>
    </Link>
  );
}

function AppTopBar({ isDark, surface, border, text, textMuted, accent, user, initials, toggleTheme }) {
  const location = useLocation();
  const label = NAV_ITEMS.find(n =>
    location.pathname === n.path || (n.path !== "/" && location.pathname.startsWith(n.path))
  )?.label || "TrackPulse";

  return (
    <div style={{
      height: "50px",
      background: isDark ? "rgba(13,17,23,0.9)" : "rgba(255,255,255,0.9)",
      backdropFilter: "blur(8px)",
      borderBottom: `1px solid ${border}`,
      display: "flex", alignItems: "center", padding: "0 28px",
      position: "sticky", top: 0, zIndex: 10,
      transition: "background 0.2s, border-color 0.2s",
    }}>
      <span style={{ flex: 1, fontSize: "12px", fontWeight: "600", color: textMuted, letterSpacing: "0.04em" }}>
        {label.toUpperCase()}
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{ fontSize: "12px", color: textMuted }}>{user.org_name || "My Workspace"}</span>
        <div style={{
          width: "26px", height: "26px", borderRadius: "50%",
          background: "linear-gradient(135deg,#5b6cf9,#7c3aed)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "10px", fontWeight: "700", color: "white",
        }}>{initials}</div>
      </div>
    </div>
  );
}

/* ── Projects List ── */
function ProjectsList({ projects, navigate, loadProjects, isDark, surface, border, text, textMuted, accent }) {
  const [deleting, setDeleting] = useState(null);

  const deleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    setDeleting(id);
    await fetch(`${API}/projects/${id}`, { method: "DELETE" });
    loadProjects();
    setDeleting(null);
  };

  const getHealth = (p) => {
    if (p.progress < 30) return { label: "Critical", color: "#f87171", border: "rgba(239,68,68,0.3)", bg: "rgba(239,68,68,0.1)", bar: "#ef4444" };
    if (p.progress < 60) return { label: "At Risk",  color: "#fb923c", border: "rgba(249,115,22,0.3)", bg: "rgba(249,115,22,0.1)", bar: "#f97316" };
    if (p.progress < 85) return { label: "On Track", color: "#4ade80", border: "rgba(34,197,94,0.3)",  bg: "rgba(34,197,94,0.1)",  bar: "#22c55e" };
    return { label: "Ahead",    color: "#a5b4fc", border: "rgba(91,108,249,0.3)", bg: "rgba(91,108,249,0.1)", bar: "#5b6cf9" };
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
        <div>
          <h1 style={{ fontSize: "20px", fontWeight: "700", color: text, marginBottom: "3px" }}>Projects</h1>
          <p style={{ fontSize: "12px", color: textMuted }}>{projects.length} project{projects.length !== 1 ? "s" : ""} in portfolio</p>
        </div>
        <button onClick={() => navigate("/create")} style={{
          padding: "9px 18px",
          background: "linear-gradient(135deg,#5b6cf9,#4f5fe8)",
          border: "none", borderRadius: "8px", color: "white",
          fontSize: "13px", fontWeight: "600", cursor: "pointer",
        }}>+ New Project</button>
      </div>

      {projects.length === 0 ? (
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: "12px", padding: "60px 32px", textAlign: "center" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>📋</div>
          <p style={{ color: textMuted, fontSize: "14px", marginBottom: "14px" }}>No projects yet</p>
          <button onClick={() => navigate("/create")} style={{ padding: "9px 18px", background: accent, border: "none", borderRadius: "8px", color: "white", cursor: "pointer", fontSize: "13px" }}>
            Create your first project
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {projects.map(p => {
            const h = getHealth(p);
            const overdue = p.end_date && new Date(p.end_date) < new Date();
            return (
              <div key={p.id}
                onClick={() => navigate(`/projects/${p.id}`)}
                style={{ background: surface, border: `1px solid ${border}`, borderRadius: "9px", padding: "14px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: "14px", transition: "border-color 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = accent}
                onMouseLeave={e => e.currentTarget.style.borderColor = border}
              >
                <div style={{ width: "4px", height: "38px", borderRadius: "2px", background: h.bar, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                    <h3 style={{ fontSize: "13px", fontWeight: "600", color: text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</h3>
                    <span style={{ fontSize: "10px", padding: "1px 7px", borderRadius: "4px", background: h.bg, border: `1px solid ${h.border}`, color: h.color, flexShrink: 0 }}>{h.label}</span>
                    {overdue && <span style={{ fontSize: "10px", padding: "1px 7px", borderRadius: "4px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", flexShrink: 0 }}>Overdue</span>}
                  </div>
                  <div style={{ display: "flex", gap: "14px", fontSize: "11px", color: textMuted }}>
                    {p.category && <span style={{ textTransform: "capitalize" }}>{p.category}</span>}
                    {p.end_date && <span>Due {p.end_date}</span>}
                    {p.budget > 0 && <span>${Number(p.budget).toLocaleString()}</span>}
                    {p.workforce_required > 0 && <span>{p.workforce_current}/{p.workforce_required} team</span>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "14px", flexShrink: 0 }}>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "17px", fontWeight: "700", color: text }}>{p.progress}%</div>
                    <div style={{ width: "72px", height: "3px", background: border, borderRadius: "2px", marginTop: "4px" }}>
                      <div style={{ height: "3px", borderRadius: "2px", width: p.progress + "%", background: h.bar }} />
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); deleteProject(p.id); }} disabled={deleting === p.id}
                    style={{ background: "transparent", border: "none", color: textMuted, cursor: "pointer", fontSize: "15px", padding: "4px", transition: "color 0.1s" }}
                    onMouseEnter={e => e.currentTarget.style.color = "#ef4444"}
                    onMouseLeave={e => e.currentTarget.style.color = textMuted}
                  >✕</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
