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
    if (user) {
      loadProjects();
      loadUnread();
    }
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
    return showSignup ? (
      <Signup setUser={handleSetUser} goLogin={() => setShowSignup(false)} />
    ) : (
      <Login setUser={handleSetUser} goSignup={() => setShowSignup(true)} />
    );
  }

  const navItem = (path, label, badge) => {
    const active = location.pathname === path || (path !== "/" && location.pathname.startsWith(path));
    return (
      <Link
        to={path}
        className={`flex items-center justify-between px-3 py-2 rounded text-sm ${
          active ? "bg-blue-600 text-white" : "text-gray-400 hover:bg-slate-700 hover:text-white"
        }`}
      >
        <span>{label}</span>
        {badge > 0 && (
          <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-slate-900 text-white overflow-hidden">
      {/* SIDEBAR */}
      <div className="w-64 bg-slate-800 flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-slate-700">
          <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wider">PRISM</h2>
          <p className="text-xs text-gray-400 mt-0.5">Project Risk Intelligence & Smart Management</p>
        </div>

        {/* USER INFO */}
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {(user.name || user.email || "U")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{user.name || user.email}</p>
              <p className="text-xs text-gray-400">{ROLE_LABELS[user.role] || user.role}</p>
            </div>
          </div>
          {user.org_name && <p className="text-xs text-gray-500 mt-2 truncate">{user.org_name}</p>}
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItem("/", "Dashboard")}
          {navItem("/create", "Create Project")}
          {navItem("/projects", "Projects")}
          {navItem("/risk", "Risk Analysis")}
          {navItem("/reports", "Reports")}
          {navItem("/recommendations", "Recommendations")}
          {navItem("/notifications", "Notifications", unreadCount)}
          {navItem("/settings", "Settings")}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <button onClick={logout} className="w-full bg-slate-700 hover:bg-red-600 p-2 rounded text-sm transition">
            Sign Out
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          <Routes>
            <Route path="/" element={<Home projects={projects} user={user} />} />

            <Route
              path="/create"
              element={<CreateProject user={user} refresh={loadProjects} />}
            />

            <Route
              path="/projects"
              element={
                <ProjectsList projects={projects} navigate={navigate} loadProjects={loadProjects} />
              }
            />

            <Route
              path="/projects/:id"
              element={<ProjectDetail user={user} refresh={loadProjects} />}
            />

            <Route path="/risk" element={<Risk projects={projects} />} />
            <Route path="/recommendations" element={<Recommendations projects={projects} user={user} />} />
            <Route path="/reports" element={<Reports projects={projects} />} />
            <Route
              path="/notifications"
              element={<Notifications user={user} onRead={loadUnread} />}
            />
            <Route path="/settings" element={<Settings user={user} setUser={handleSetUser} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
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

  const getHealth = (p) => {
    if (p.progress < 30) return { label: "Critical", cls: "text-red-400 bg-red-900/40" };
    if (p.progress < 60) return { label: "At Risk", cls: "text-orange-400 bg-orange-900/40" };
    if (p.progress < 85) return { label: "On Track", cls: "text-green-400 bg-green-900/40" };
    return { label: "Ahead", cls: "text-blue-400 bg-blue-900/40" };
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Projects</h1>
          <p className="text-gray-400">{projects.length} project{projects.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => navigate("/create")}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          + New Project
        </button>
      </div>

      {projects.length === 0 && (
        <div className="bg-slate-800 rounded-xl p-12 text-center">
          <p className="text-gray-400 text-lg mb-3">No projects yet</p>
          <button onClick={() => navigate("/create")} className="bg-blue-600 px-4 py-2 rounded text-sm">
            Create your first project
          </button>
        </div>
      )}

      <div className="grid gap-4">
        {projects.map(p => {
          const h = getHealth(p);
          const overdue = p.end_date && new Date(p.end_date) < new Date();
          return (
            <div
              key={p.id}
              className="bg-slate-800 rounded-xl p-5 border border-slate-700 hover:border-blue-500 transition cursor-pointer"
              onClick={() => navigate(`/projects/${p.id}`)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0 mr-4">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold text-lg truncate">{p.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${h.cls}`}>{h.label}</span>
                    {overdue && <span className="text-xs px-2 py-0.5 rounded-full bg-red-600 text-white flex-shrink-0">Overdue</span>}
                  </div>
                  <p className="text-gray-400 text-sm truncate">{p.description || "No description"}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500">
                    {p.category && <span className="capitalize">{p.category}</span>}
                    {p.end_date && <span>Due: {p.end_date}</span>}
                    {p.budget > 0 && <span>Budget: ${Number(p.budget).toLocaleString()}</span>}
                    {p.workforce_required > 0 && <span>Team: {p.workforce_current}/{p.workforce_required}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <p className="text-2xl font-bold">{p.progress}%</p>
                    <div className="w-24 bg-slate-700 h-1.5 rounded mt-1">
                      <div
                        className={`h-1.5 rounded transition-all ${p.progress < 30 ? "bg-red-500" : p.progress < 60 ? "bg-orange-400" : "bg-green-400"}`}
                        style={{ width: p.progress + "%" }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); deleteProject(p.id); }}
                    disabled={deleting === p.id}
                    className="text-gray-500 hover:text-red-400 p-1 rounded transition"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
