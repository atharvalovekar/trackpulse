import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Risk({ projects }) {
  const navigate = useNavigate();
  const [delayData, setDelayData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (projects.length === 0) return;
    setLoading(true);
    Promise.all(
      projects.map(p =>
        fetch(`${API}/projects/${p.id}/delays`)
          .then(r => r.json())
          .then(delays => ({ id: p.id, delays: Array.isArray(delays) ? delays : [] }))
      )
    ).then(results => {
      const map = {};
      results.forEach(r => { map[r.id] = r.delays; });
      setDelayData(map);
      setLoading(false);
    });
  }, [projects]);

  const getRisk = (p) => {
    const delays = delayData[p.id] || [];
    const hasOverdue = p.end_date && new Date(p.end_date) < new Date();
    const criticalFactors = delays.filter(d => d.severity === "critical").length;
    const totalImpact = delays.reduce((a, d) => a + Number(d.impact_days || 0), 0);

    if (p.progress < 30 || criticalFactors > 0 || (hasOverdue && totalImpact > 30)) {
      return { level: "CRITICAL", color: "border-red-500 bg-red-900/20", text: "text-red-400", badge: "bg-red-600" };
    }
    if (p.progress < 60 || hasOverdue || totalImpact > 0) {
      return { level: "HIGH", color: "border-orange-500 bg-orange-900/20", text: "text-orange-400", badge: "bg-orange-600" };
    }
    if (p.progress < 80) {
      return { level: "MEDIUM", color: "border-yellow-500 bg-yellow-900/20", text: "text-yellow-400", badge: "bg-yellow-600" };
    }
    return { level: "LOW", color: "border-green-500 bg-green-900/20", text: "text-green-400", badge: "bg-green-600" };
  };

  const getOverdueDays = (p) => {
    if (!p.end_date) return 0;
    const diff = new Date() - new Date(p.end_date);
    return diff > 0 ? Math.floor(diff / 86400000) : 0;
  };

  const allDelays = Object.values(delayData).flat();
  const categoryTotals = allDelays.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + Number(d.impact_days || 0);
    return acc;
  }, {});
  const topCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxImpact = topCategories[0]?.[1] || 1;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-1">Risk Analysis</h1>
      <p className="text-gray-400 mb-6">Delay risk detection across all projects</p>

      {/* PORTFOLIO SUMMARY */}
      {projects.length > 0 && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          {["CRITICAL","HIGH","MEDIUM","LOW"].map(level => {
            const count = projects.filter(p => getRisk(p).level === level).length;
            const cls = { CRITICAL: "text-red-400", HIGH: "text-orange-400", MEDIUM: "text-yellow-400", LOW: "text-green-400" }[level];
            return (
              <div key={level} className="bg-slate-800 p-4 rounded-xl text-center">
                <p className="text-gray-400 text-xs">{level}</p>
                <p className={`text-3xl font-bold ${cls}`}>{count}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* DELAY CAUSE BREAKDOWN */}
      {topCategories.length > 0 && (
        <div className="bg-slate-800 p-5 rounded-xl mb-6">
          <h3 className="font-semibold mb-4">Top Delay Causes (Portfolio-wide)</h3>
          <div className="space-y-3">
            {topCategories.map(([cat, days]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-sm text-gray-300 w-48 truncate">{cat}</span>
                <div className="flex-1 bg-slate-700 h-2 rounded">
                  <div className="bg-orange-400 h-2 rounded transition-all" style={{ width: `${(days / maxImpact) * 100}%` }} />
                </div>
                <span className="text-orange-400 text-sm w-16 text-right">{days}d</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROJECT CARDS */}
      {loading && <p className="text-gray-400 mb-4">Loading delay data...</p>}

      {projects.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-12 text-center">
          <p className="text-gray-400">No projects to analyse.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map(p => {
            const risk = getRisk(p);
            const overdueDays = getOverdueDays(p);
            const delays = delayData[p.id] || [];
            const totalImpact = delays.reduce((a, d) => a + Number(d.impact_days || 0), 0);
            const plannedProg = p.start_date && p.end_date ? (() => {
              const total = new Date(p.end_date) - new Date(p.start_date);
              const elapsed = new Date() - new Date(p.start_date);
              return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
            })() : 70;

            return (
              <div key={p.id} className={`rounded-xl p-5 border-l-4 ${risk.color}`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="font-semibold text-lg">{p.name}</h2>
                      <span className={`text-xs px-2 py-0.5 rounded text-white ${risk.badge}`}>{risk.level}</span>
                      {overdueDays > 0 && <span className="text-xs bg-red-600 text-white px-2 py-0.5 rounded">Overdue {overdueDays}d</span>}
                    </div>
                    <p className="text-gray-400 text-sm capitalize">{p.category} · Updated {p.updated_at ? new Date(p.updated_at).toLocaleDateString() : "today"}</p>
                  </div>
                  <div className="text-right">
                    <p className={`${risk.text} font-bold text-lg`}>{p.progress}% actual</p>
                    <p className="text-gray-400 text-xs">{plannedProg}% planned</p>
                  </div>
                </div>

                {/* PROGRESS COMPARISON */}
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Planned Progress</p>
                    <div className="w-full bg-slate-700 h-2 rounded">
                      <div className="bg-blue-400 h-2 rounded" style={{ width: plannedProg + "%" }} />
                    </div>
                    <p className="text-xs text-blue-400 mt-1">{plannedProg}%</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Actual Progress</p>
                    <div className="w-full bg-slate-700 h-2 rounded">
                      <div className={`${p.progress < 30 ? "bg-red-400" : p.progress < 60 ? "bg-orange-400" : "bg-green-400"} h-2 rounded`} style={{ width: p.progress + "%" }} />
                    </div>
                    <p className={`text-xs mt-1 ${risk.text}`}>{p.progress}%</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs mb-1">Total Delay Impact</p>
                    <p className={`font-bold mt-1 ${totalImpact > 0 ? "text-orange-400" : "text-green-400"}`}>
                      {totalImpact > 0 ? `+${totalImpact} days` : "None logged"}
                    </p>
                  </div>
                </div>

                {/* DELAY FACTORS */}
                {delays.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {[...new Set(delays.map(d => d.category))].slice(0, 4).map(cat => (
                      <span key={cat} className="bg-slate-700 px-3 py-1 rounded text-xs">{cat}</span>
                    ))}
                    {delays.length > 4 && <span className="bg-slate-700 px-3 py-1 rounded text-xs">+{delays.length - 4} more</span>}
                  </div>
                )}

                <div className="flex gap-3 mt-2">
                  <button
                    onClick={() => navigate(`/projects/${p.id}`)}
                    className="text-blue-400 text-xs hover:underline"
                  >
                    View Details →
                  </button>
                  <button
                    onClick={() => navigate(`/projects/${p.id}#delays`)}
                    className="text-orange-400 text-xs hover:underline"
                  >
                    Log Delay Factor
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
