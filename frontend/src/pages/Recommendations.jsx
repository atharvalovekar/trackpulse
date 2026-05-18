import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Recommendations({ projects, user }) {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState({});
  const [loading, setLoading] = useState({});

  const analyse = async (projectId) => {
    setLoading(l => ({ ...l, [projectId]: true }));
    const res = await fetch(`${API}/ai/analyze/${projectId}`, { method: "POST" }).then(r => r.json());
    if (res.ok) setAnalyses(a => ({ ...a, [projectId]: res }));
    setLoading(l => ({ ...l, [projectId]: false }));
  };

  const analyseAll = async () => {
    for (const p of projects) await analyse(p.id);
  };

  const prioColors = {
    critical: "bg-red-700 text-red-100",
    high: "bg-orange-600 text-orange-100",
    medium: "bg-yellow-600 text-yellow-100",
  };

  const healthColors = {
    critical: "text-red-400",
    "at-risk": "text-orange-400",
    "on-track": "text-green-400",
    ahead: "text-blue-400",
  };

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold">Recommendations</h1>
          <p className="text-gray-400 mt-1">AI-powered suggestions to recover and optimise projects.</p>
        </div>
        {projects.length > 0 && (
          <button
            onClick={analyseAll}
            className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Analyse All Projects
          </button>
        )}
      </div>

      {projects.length === 0 && (
        <div className="bg-slate-800 rounded-xl p-12 text-center">
          <p className="text-gray-400">No projects yet.</p>
        </div>
      )}

      <div className="space-y-6">
        {projects.map(p => {
          const result = analyses[p.id];
          const isLoading = loading[p.id];
          const a = result?.analysis;

          return (
            <div key={p.id} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
              {/* PROJECT HEADER */}
              <div className="flex justify-between items-center p-5 border-b border-slate-700">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="font-semibold text-lg">{p.name}</h2>
                    {a && (
                      <span className={`text-sm font-medium capitalize ${healthColors[a.overallHealth] || ""}`}>
                        {a.overallHealth?.replace("-", " ")}
                      </span>
                    )}
                  </div>
                  <p className="text-gray-400 text-sm capitalize">{p.category} · {p.progress}% progress</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigate(`/projects/${p.id}`)}
                    className="text-blue-400 text-sm hover:underline"
                  >
                    Open Project
                  </button>
                  <button
                    onClick={() => analyse(p.id)}
                    disabled={isLoading}
                    className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded text-sm disabled:opacity-50 transition"
                  >
                    {isLoading ? "Analysing..." : result ? "Refresh" : "Analyse"}
                  </button>
                </div>
              </div>

              {isLoading && (
                <div className="flex items-center gap-3 p-5 text-gray-400">
                  <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  Running AI analysis...
                </div>
              )}

              {!result && !isLoading && (
                <div className="p-5 text-gray-400 text-sm">
                  Click "Analyse" to get AI-powered recommendations for this project.
                </div>
              )}

              {result && a && (
                <div className="p-5">
                  {/* SUMMARY */}
                  <p className="text-gray-300 text-sm mb-4 bg-slate-700/50 p-3 rounded-lg">{a.summary}</p>

                  <div className="grid grid-cols-2 gap-5">
                    {/* IMMEDIATE ACTIONS */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">Immediate Actions</h3>
                      <div className="space-y-2">
                        {a.immediateActions?.map((action, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5 ${prioColors[action.priority] || prioColors.medium}`}>
                              {action.priority}
                            </span>
                            <div>
                              <p className="text-sm text-gray-200">{action.action}</p>
                              <p className="text-xs text-gray-400">{action.timeframe}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* RESOURCE RECOMMENDATIONS */}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-3">Resources</h3>
                      {a.resourceRecommendations && (
                        <div className="space-y-2">
                          {Object.entries(a.resourceRecommendations).map(([k, v]) => (
                            <div key={k} className="p-2 bg-slate-700/50 rounded">
                              <p className="text-xs text-gray-400 capitalize">{k}</p>
                              <p className="text-sm text-gray-200">{v}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* ROOT CAUSES */}
                  {a.rootCauses?.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">Root Causes</h3>
                      <div className="flex flex-wrap gap-2">
                        {a.rootCauses.map((c, i) => (
                          <span key={i} className="bg-slate-700 text-gray-300 px-3 py-1 rounded text-xs">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-700">
                    <p className="text-xs text-gray-500">
                      {result.source === "ai" ? "Powered by Claude AI" : "Rule-based analysis"}
                      {a.riskScore !== undefined && ` · Risk score: ${a.riskScore}/100`}
                    </p>
                    {a.estimatedDelayDays > 0 && (
                      <p className="text-orange-400 text-xs">Est. delay: +{a.estimatedDelayDays} days</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
