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
  const onTrack = projects.filter(p => p.progress >= 60).length;
  const overdue = projects.filter(p => p.end_date && new Date(p.end_date) < new Date()).length;
  const avgProgress = total > 0 ? (projects.reduce((a, b) => a + Number(b.progress), 0) / total).toFixed(1) : 0;

  const totalBudget = projects.reduce((a, b) => a + Number(b.budget || 0), 0);
  const totalBudgetUsed = projects.reduce((a, b) => a + Number(b.budget_used || 0), 0);
  const totalWorkforceReq = projects.reduce((a, b) => a + Number(b.workforce_required || 0), 0);
  const totalWorkforceCur = projects.reduce((a, b) => a + Number(b.workforce_current || 0), 0);

  const recentProjects = [...projects].slice(0, 5);

  const getHealth = (p) => {
    if (p.progress < 30) return { label: "Critical", cls: "text-red-400" };
    if (p.progress < 60) return { label: "At Risk", cls: "text-orange-400" };
    if (p.progress < 85) return { label: "On Track", cls: "text-green-400" };
    return { label: "Ahead", cls: "text-blue-400" };
  };

  return (
    <div>
      {/* HEADER */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome, {user?.name || ROLE_LABELS[user?.role] || "User"}
          </h1>
          <p className="text-gray-400 mt-1">{today}</p>
          {user?.org_name && <p className="text-gray-500 text-sm mt-0.5">{user.org_name}</p>}
        </div>
        <button
          onClick={() => navigate("/create")}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          + New Project
        </button>
      </div>

      {/* STAT CARDS ROW 1 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Projects" value={total} sub={`${onTrack} on track`} subCls="text-green-400" />
        <StatCard label="Critical" value={critical} sub="Need immediate action" subCls="text-red-400" accent="text-red-400" />
        <StatCard label="At Risk" value={atRisk} sub="Require attention" subCls="text-orange-400" accent="text-orange-400" />
        <StatCard label="Overdue" value={overdue} sub="Past deadline" subCls="text-red-400" accent="text-red-400" />
      </div>

      {/* ROW 2 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard label="Avg Progress" value={`${avgProgress}%`} sub="Across all projects" subCls="text-blue-400" accent="text-blue-400" />
        {totalBudget > 0 && (
          <StatCard
            label="Total Budget"
            value={`$${totalBudget.toLocaleString()}`}
            sub={`$${totalBudgetUsed.toLocaleString()} used (${totalBudget > 0 ? ((totalBudgetUsed / totalBudget) * 100).toFixed(0) : 0}%)`}
            subCls={totalBudgetUsed / totalBudget > 0.9 ? "text-red-400" : "text-gray-400"}
          />
        )}
        {totalWorkforceReq > 0 && (
          <StatCard
            label="Total Workforce"
            value={`${totalWorkforceCur}/${totalWorkforceReq}`}
            sub={totalWorkforceCur < totalWorkforceReq ? `${totalWorkforceReq - totalWorkforceCur} positions open` : "Fully staffed"}
            subCls={totalWorkforceCur < totalWorkforceReq ? "text-orange-400" : "text-green-400"}
          />
        )}
      </div>

      {/* BOTTOM ROW */}
      <div className="grid grid-cols-3 gap-6">
        {/* RECENT PROJECTS */}
        <div className="col-span-2 bg-slate-800 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Recent Projects</h3>
            <button onClick={() => navigate("/projects")} className="text-blue-400 text-sm hover:underline">View all</button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-3">No projects yet</p>
              <button onClick={() => navigate("/create")} className="bg-blue-600 px-4 py-2 rounded text-sm">
                Create first project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map(p => {
                const h = getHealth(p);
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-4 p-3 bg-slate-700/50 rounded-lg hover:bg-slate-700 cursor-pointer transition"
                    onClick={() => navigate(`/projects/${p.id}`)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm truncate">{p.name}</span>
                        {p.end_date && new Date(p.end_date) < new Date() && (
                          <span className="text-xs bg-red-600 px-1.5 py-0.5 rounded">Overdue</span>
                        )}
                      </div>
                      <div className="flex gap-3 text-xs text-gray-400 mt-0.5">
                        <span className="capitalize">{p.category || "project"}</span>
                        {p.end_date && <span>Due {p.end_date}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-20">
                        <div className="w-full bg-slate-600 h-1.5 rounded">
                          <div
                            className={`h-1.5 rounded ${p.progress < 30 ? "bg-red-500" : p.progress < 60 ? "bg-orange-400" : "bg-green-400"}`}
                            style={{ width: p.progress + "%" }}
                          />
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${h.cls} w-8 text-right`}>{p.progress}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* HEALTH BREAKDOWN */}
        <div className="bg-slate-800 p-6 rounded-2xl">
          <h3 className="font-semibold mb-4">Portfolio Health</h3>
          {total === 0 ? (
            <p className="text-gray-400 text-sm">No data yet</p>
          ) : (
            <div className="space-y-4">
              <HealthBar label="Critical" count={critical} total={total} cls="bg-red-500" />
              <HealthBar label="At Risk" count={atRisk} total={total} cls="bg-orange-400" />
              <HealthBar label="On Track" count={onTrack - projects.filter(p => p.progress >= 85).length} total={total} cls="bg-green-400" />
              <HealthBar label="Ahead" count={projects.filter(p => p.progress >= 85).length} total={total} cls="bg-blue-400" />
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-700">
            <p className="text-xs text-gray-400 mb-1">Quick Actions</p>
            <div className="space-y-2">
              <button onClick={() => navigate("/risk")} className="w-full text-left text-sm text-orange-400 hover:text-orange-300">
                → View Risk Analysis
              </button>
              <button onClick={() => navigate("/recommendations")} className="w-full text-left text-sm text-blue-400 hover:text-blue-300">
                → AI Recommendations
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, subCls, accent }) {
  return (
    <div className="bg-slate-800 p-5 rounded-2xl">
      <p className="text-gray-400 text-sm">{label}</p>
      <h2 className={`text-3xl font-bold mt-1 ${accent || ""}`}>{value}</h2>
      {sub && <p className={`text-xs mt-2 ${subCls || "text-gray-400"}`}>{sub}</p>}
    </div>
  );
}

function HealthBar({ label, count, total, cls }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-300">{label}</span>
        <span className="text-gray-400">{count} ({pct.toFixed(0)}%)</span>
      </div>
      <div className="w-full bg-slate-700 h-2 rounded">
        <div className={`${cls} h-2 rounded transition-all`} style={{ width: pct + "%" }} />
      </div>
    </div>
  );
}
