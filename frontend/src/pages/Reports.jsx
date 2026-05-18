import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Reports({ projects }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");

  const getStatus = (p) => {
    if (p.status === "completed") return { text: "Completed", color: "text-blue-400" };
    if (p.status === "on-hold") return { text: "On Hold", color: "text-gray-400" };
    if (p.status === "cancelled") return { text: "Cancelled", color: "text-gray-500" };
    const overdue = p.end_date && new Date(p.end_date) < new Date();
    if (overdue) return { text: "Overdue", color: "text-red-400" };
    return { text: "Active", color: "text-green-400" };
  };

  const getRisk = (p) => {
    if (p.progress < 30) return { text: "Critical", color: "bg-red-600" };
    if (p.progress < 50) return { text: "High", color: "bg-orange-500" };
    if (p.progress < 75) return { text: "Medium", color: "bg-yellow-500 text-black" };
    return { text: "Low", color: "bg-green-600" };
  };

  const filtered = filter === "all" ? projects :
    filter === "overdue" ? projects.filter(p => p.end_date && new Date(p.end_date) < new Date()) :
    filter === "critical" ? projects.filter(p => p.progress < 30) :
    projects.filter(p => p.status === filter);

  const totalBudget = projects.reduce((a, b) => a + Number(b.budget || 0), 0);
  const totalUsed = projects.reduce((a, b) => a + Number(b.budget_used || 0), 0);
  const avgProgress = projects.length > 0 ? (projects.reduce((a, b) => a + Number(b.progress), 0) / projects.length).toFixed(1) : 0;

  const exportCSV = () => {
    const headers = ["ID", "Name", "Category", "Status", "Risk", "Progress%", "Start", "End", "Budget", "Budget Used", "Workforce Req", "Workforce Cur", "Customer"];
    const rows = filtered.map(p => [
      p.id, p.name, p.category || "", getStatus(p).text, getRisk(p).text, p.progress,
      p.start_date || "", p.end_date || "", p.budget || 0, p.budget_used || 0,
      p.workforce_required || 0, p.workforce_current || 0, p.customer || "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `project-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-gray-400 mt-1">Project portfolio overview and data export.</p>
        </div>
        <button onClick={exportCSV} className="bg-green-700 hover:bg-green-600 px-4 py-2 rounded-lg text-sm font-medium transition">
          Export CSV
        </button>
      </div>

      {/* SUMMARY ROW */}
      {projects.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-gray-400 text-xs">Total Projects</p>
            <p className="text-2xl font-bold">{projects.length}</p>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-gray-400 text-xs">Avg Progress</p>
            <p className="text-2xl font-bold text-blue-400">{avgProgress}%</p>
          </div>
          {totalBudget > 0 && (
            <div className="bg-slate-800 p-4 rounded-xl">
              <p className="text-gray-400 text-xs">Total Budget</p>
              <p className="text-2xl font-bold">${totalBudget.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-1">${totalUsed.toLocaleString()} used</p>
            </div>
          )}
          <div className="bg-slate-800 p-4 rounded-xl">
            <p className="text-gray-400 text-xs">Overdue</p>
            <p className="text-2xl font-bold text-red-400">
              {projects.filter(p => p.end_date && new Date(p.end_date) < new Date()).length}
            </p>
          </div>
        </div>
      )}

      {/* FILTERS */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {["all", "overdue", "critical", "active", "on-hold", "completed"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded text-sm capitalize transition ${filter === f ? "bg-blue-600 text-white" : "bg-slate-700 text-gray-300 hover:bg-slate-600"}`}
          >
            {f}
          </button>
        ))}
        {filtered.length !== projects.length && (
          <span className="text-gray-400 text-sm self-center ml-2">{filtered.length} of {projects.length} shown</span>
        )}
      </div>

      {/* TABLE */}
      <div className="bg-slate-800 rounded-xl overflow-hidden">
        <div className="grid text-gray-400 text-xs p-4 border-b border-slate-700 uppercase tracking-wider"
          style={{ gridTemplateColumns: "2rem 1fr 6rem 5rem 5rem 8rem 5rem 6rem 4rem" }}>
          <span>#</span>
          <span>Project Name</span>
          <span>Category</span>
          <span>Status</span>
          <span>Risk</span>
          <span>Progress</span>
          <span>Deadline</span>
          <span>Budget</span>
          <span></span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No projects match this filter.</div>
        ) : (
          filtered.map((p, index) => {
            const status = getStatus(p);
            const risk = getRisk(p);
            const budgetPct = p.budget > 0 ? ((p.budget_used / p.budget) * 100).toFixed(0) : null;

            return (
              <div
                key={p.id}
                className="grid p-4 border-b border-slate-700 items-center hover:bg-slate-700/30 transition"
                style={{ gridTemplateColumns: "2rem 1fr 6rem 5rem 5rem 8rem 5rem 6rem 4rem" }}
              >
                <span className="text-gray-500 text-xs">{index + 1}</span>
                <div>
                  <p className="font-medium text-sm truncate">{p.name}</p>
                  {p.customer && <p className="text-gray-500 text-xs truncate">{p.customer}</p>}
                </div>
                <span className="text-xs text-gray-400 capitalize">{p.category || "—"}</span>
                <span className={`text-xs ${status.color}`}>{status.text}</span>
                <span>
                  <span className={`px-2 py-0.5 text-xs rounded text-white ${risk.color}`}>{risk.text}</span>
                </span>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-slate-700 h-1.5 rounded">
                    <div
                      className={`h-1.5 rounded ${p.progress < 30 ? "bg-red-500" : p.progress < 60 ? "bg-orange-400" : "bg-green-400"}`}
                      style={{ width: p.progress + "%" }}
                    />
                  </div>
                  <span className="text-xs w-8 text-right">{p.progress}%</span>
                </div>
                <span className={`text-xs ${p.end_date && new Date(p.end_date) < new Date() ? "text-red-400" : "text-gray-400"}`}>
                  {p.end_date || "—"}
                </span>
                <span className="text-xs text-gray-400">
                  {p.budget > 0 ? `$${Number(p.budget).toLocaleString()}${budgetPct ? ` (${budgetPct}%)` : ""}` : "—"}
                </span>
                <button
                  onClick={() => navigate(`/projects/${p.id}`)}
                  className="text-blue-400 text-xs hover:underline"
                >
                  View
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
