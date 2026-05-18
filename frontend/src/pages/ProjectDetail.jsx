import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const DELAY_CATEGORIES = [
  "Resource Shortage", "Budget Overrun", "Scope Creep", "Workforce Issues",
  "Logistics / Supply", "Transportation", "External Dependencies", "Technical Debt",
  "Regulatory / Compliance", "Weather / Environmental", "Communication Breakdown",
  "Procurement Delays", "Management Issues", "Other",
];

const SEVERITIES = [
  { value: "low", label: "Low", cls: "bg-green-700 text-green-200" },
  { value: "medium", label: "Medium", cls: "bg-yellow-700 text-yellow-200" },
  { value: "high", label: "High", cls: "bg-orange-700 text-orange-200" },
  { value: "critical", label: "Critical", cls: "bg-red-700 text-red-200" },
];

export default function ProjectDetail({ user, refresh }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [project, setProject] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [delays, setDelays] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState({});

  const load = async () => {
    setLoading(true);
    const [pRes, mRes, dRes, uRes] = await Promise.all([
      fetch(`${API}/project/${id}`).then(r => r.json()),
      fetch(`${API}/projects/${id}/milestones`).then(r => r.json()),
      fetch(`${API}/projects/${id}/delays`).then(r => r.json()),
      fetch(`${API}/projects/${id}/updates`).then(r => r.json()),
    ]);
    setProject(pRes);
    setEditForm(pRes);
    setMilestones(Array.isArray(mRes) ? mRes : []);
    setDelays(Array.isArray(dRes) ? dRes : []);
    setUpdates(Array.isArray(uRes) ? uRes : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, [id]);

  const saveProject = async () => {
    setSaving(true);
    await fetch(`${API}/projects/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    await load();
    refresh();
    setEditMode(false);
    setSaving(false);
  };

  const runAnalysis = async () => {
    setAnalyzing(true);
    setTab("ai");
    const res = await fetch(`${API}/ai/analyze/${id}`, { method: "POST" }).then(r => r.json());
    if (res.ok) setAnalysis(res);
    setAnalyzing(false);
  };

  if (loading) return <div className="text-gray-400 p-8">Loading project...</div>;
  if (!project || project.ok === false) return (
    <div className="text-center py-16">
      <p className="text-gray-400 text-lg mb-4">Project not found.</p>
      <button onClick={() => navigate("/projects")} className="text-blue-400 hover:underline">Back to projects</button>
    </div>
  );

  const overdue = project.end_date && new Date(project.end_date) < new Date();
  const overdueDays = overdue ? Math.floor((new Date() - new Date(project.end_date)) / 86400000) : 0;
  const budgetPct = project.budget > 0 ? ((project.budget_used / project.budget) * 100).toFixed(1) : null;
  const progress = Number(project.progress);

  const TABS = ["overview", "milestones", "delays", "updates", "employees", "attendance", "ai"];

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={() => navigate("/projects")} className="text-gray-400 text-sm hover:text-white mb-2 flex items-center gap-1">
            ← Projects
          </button>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <div className="flex gap-3 mt-2 flex-wrap">
            <span className="text-xs bg-slate-700 px-2 py-1 rounded capitalize">{project.category}</span>
            {project.customer && <span className="text-xs text-gray-400">Client: {project.customer}</span>}
            {overdue && <span className="text-xs bg-red-600 px-2 py-1 rounded">Overdue by {overdueDays}d</span>}
            <span className={`text-xs px-2 py-1 rounded ${
              progress < 30 ? "bg-red-900 text-red-300" :
              progress < 60 ? "bg-orange-900 text-orange-300" :
              progress < 85 ? "bg-green-900 text-green-300" : "bg-blue-900 text-blue-300"
            }`}>
              {progress < 30 ? "Critical" : progress < 60 ? "At Risk" : progress < 85 ? "On Track" : "Ahead"}
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={runAnalysis} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium transition">
            AI Analysis
          </button>
          <button onClick={() => { setEditMode(!editMode); setEditForm(project); }} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg text-sm transition">
            {editMode ? "Cancel" : "Edit"}
          </button>
        </div>
      </div>

      {/* EDIT PANEL */}
      {editMode && (
        <EditPanel form={editForm} setForm={setEditForm} onSave={saveProject} saving={saving} />
      )}

      {/* TABS */}
      <div className="flex gap-1 mb-6 bg-slate-800 p-1 rounded-xl w-fit">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition capitalize ${
              tab === t ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
            }`}
          >
            {t === "ai" ? "AI Analysis" : t.charAt(0).toUpperCase() + t.slice(1)}
            {t === "delays" && delays.length > 0 && (
              <span className="ml-1.5 bg-orange-500 text-white text-xs rounded-full px-1.5">{delays.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* TAB CONTENT */}
      {tab === "overview" && <OverviewTab project={project} delays={delays} milestones={milestones} budgetPct={budgetPct} overdueDays={overdueDays} />}
      {tab === "milestones" && <MilestonesTab projectId={id} milestones={milestones} onRefresh={load} />}
      {tab === "delays" && <DelaysTab projectId={id} delays={delays} onRefresh={load} />}
      {tab === "updates" && <UpdatesTab projectId={id} updates={updates} project={project} onRefresh={load} />}
      {tab === "employees" && <EmployeesTab projectId={id} project={project} />}
      {tab === "attendance" && <AttendanceTab projectId={id} project={project} />}
      {tab === "ai" && <AITab analysis={analysis} analyzing={analyzing} onRun={runAnalysis} />}
    </div>
  );
}

/* ── EDIT PANEL ── */
function EditPanel({ form, setForm, onSave, saving }) {
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="bg-slate-800 border border-blue-500 rounded-xl p-6 mb-6">
      <h3 className="font-semibold mb-4">Edit Project</h3>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Progress %">
          <input type="number" min="0" max="100" className="inp" value={form.progress || 0} onChange={e => set("progress", e.target.value)} />
        </Field>
        <Field label="Status">
          <select className="inp" value={form.status} onChange={e => set("status", e.target.value)}>
            {["active","on-hold","completed","cancelled"].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </Field>
        <Field label="Budget Used ($)">
          <input type="number" min="0" className="inp" value={form.budget_used || 0} onChange={e => set("budget_used", e.target.value)} />
        </Field>
        <Field label="Total Budget ($)">
          <input type="number" min="0" className="inp" value={form.budget || 0} onChange={e => set("budget", e.target.value)} />
        </Field>
        <Field label="Current Workforce">
          <input type="number" min="0" className="inp" value={form.workforce_current || 0} onChange={e => set("workforce_current", e.target.value)} />
        </Field>
        <Field label="Required Workforce">
          <input type="number" min="0" className="inp" value={form.workforce_required || 0} onChange={e => set("workforce_required", e.target.value)} />
        </Field>
        <Field label="New End Date">
          <input type="date" className="inp" value={form.end_date || ""} onChange={e => set("end_date", e.target.value)} />
        </Field>
      </div>
      <div className="mt-4 col-span-2">
        <Field label="Description">
          <textarea className="inp w-full h-20 resize-none" value={form.description || ""} onChange={e => set("description", e.target.value)} />
        </Field>
      </div>
      <button onClick={onSave} disabled={saving} className="mt-4 bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg text-sm disabled:opacity-50">
        {saving ? "Saving..." : "Save Changes"}
      </button>
      <style>{`.inp { width:100%; background:rgb(15 23 42); border:1px solid rgb(51 65 85); padding:8px 12px; border-radius:6px; color:white; outline:none; } .inp:focus { border-color:rgb(59 130 246); }`}</style>
    </div>
  );
}

/* ── OVERVIEW TAB ── */
function OverviewTab({ project, delays, milestones, budgetPct, overdueDays }) {
  const prog = Number(project.progress);
  const completedMS = milestones.filter(m => m.status === "completed").length;
  const criticalDelays = delays.filter(d => d.severity === "critical" || d.severity === "high").length;
  const totalImpact = delays.reduce((a, d) => a + Number(d.impact_days || 0), 0);

  return (
    <div className="space-y-6">
      {/* KEY METRICS */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard label="Progress" value={`${prog}%`} bar={prog} barCls={prog < 30 ? "bg-red-500" : prog < 60 ? "bg-orange-400" : "bg-green-400"} />
        <MetricCard label="Milestones" value={`${completedMS}/${milestones.length}`} sub={milestones.length > 0 ? `${((completedMS/milestones.length)*100).toFixed(0)}% done` : "None set"} />
        <MetricCard label="Delay Impact" value={`${totalImpact}d`} sub={`${criticalDelays} critical factors`} subCls={criticalDelays > 0 ? "text-red-400" : "text-gray-400"} />
        {overdueDays > 0
          ? <MetricCard label="Overdue" value={`${overdueDays}d`} subCls="text-red-400" sub="Past deadline" />
          : <MetricCard label="Days Left" value={project.end_date ? Math.max(0, Math.floor((new Date(project.end_date) - new Date()) / 86400000)) + "d" : "—"} sub="Until deadline" />
        }
      </div>

      {/* DETAILS */}
      <div className="grid grid-cols-2 gap-6">
        <div className="bg-slate-800 p-5 rounded-xl space-y-3">
          <h3 className="font-semibold text-gray-200 mb-3">Project Details</h3>
          <DetailRow label="Description" value={project.description || "—"} />
          <DetailRow label="Category" value={project.category} className="capitalize" />
          <DetailRow label="Start Date" value={project.start_date || "—"} />
          <DetailRow label="Deadline" value={project.end_date || "—"} />
          <DetailRow label="Status" value={project.status} className="capitalize" />
          {project.customer && <DetailRow label="Client" value={project.customer} />}
        </div>

        <div className="bg-slate-800 p-5 rounded-xl space-y-3">
          <h3 className="font-semibold text-gray-200 mb-3">Resources</h3>
          {project.budget > 0 ? (
            <>
              <DetailRow label="Total Budget" value={`$${Number(project.budget).toLocaleString()}`} />
              <DetailRow label="Budget Used" value={`$${Number(project.budget_used || 0).toLocaleString()} (${budgetPct}%)`} />
              <div className="mt-2">
                <div className="w-full bg-slate-700 h-2 rounded">
                  <div
                    className={`h-2 rounded transition-all ${Number(budgetPct) > 90 ? "bg-red-500" : Number(budgetPct) > 70 ? "bg-orange-400" : "bg-blue-400"}`}
                    style={{ width: Math.min(100, Number(budgetPct)) + "%" }}
                  />
                </div>
              </div>
            </>
          ) : <p className="text-gray-500 text-sm">No budget set</p>}

          {project.workforce_required > 0 ? (
            <>
              <DetailRow label="Workforce" value={`${project.workforce_current || 0} / ${project.workforce_required} people`} />
              <div className="w-full bg-slate-700 h-2 rounded mt-2">
                <div
                  className={`h-2 rounded ${project.workforce_current >= project.workforce_required ? "bg-green-400" : "bg-orange-400"}`}
                  style={{ width: Math.min(100, ((project.workforce_current / project.workforce_required) * 100)) + "%" }}
                />
              </div>
              {project.workforce_current < project.workforce_required && (
                <p className="text-orange-400 text-xs">{project.workforce_required - project.workforce_current} positions unfilled</p>
              )}
            </>
          ) : <p className="text-gray-500 text-sm">No workforce data</p>}
        </div>
      </div>

      {/* TOP DELAY FACTORS */}
      {delays.length > 0 && (
        <div className="bg-slate-800 p-5 rounded-xl">
          <h3 className="font-semibold mb-3">Top Delay Factors</h3>
          <div className="space-y-2">
            {delays.slice(0, 4).map(d => {
              const sev = SEVERITIES.find(s => s.value === d.severity) || SEVERITIES[1];
              return (
                <div key={d.id} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                  <span className={`text-xs px-2 py-0.5 rounded ${sev.cls} flex-shrink-0`}>{sev.label}</span>
                  <span className="text-sm flex-1 truncate">{d.category}: {d.description}</span>
                  <span className="text-orange-400 text-sm font-medium flex-shrink-0">+{d.impact_days}d</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── MILESTONES TAB ── */
function MilestonesTab({ projectId, milestones, onRefresh }) {
  const [form, setForm] = useState({ title: "", planned_date: "", weight: 10 });
  const [adding, setAdding] = useState(false);
  const [show, setShow] = useState(false);

  const add = async () => {
    if (!form.title || !form.planned_date) return;
    setAdding(true);
    await fetch(`${API}/projects/${projectId}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ title: "", planned_date: "", weight: 10 });
    setShow(false);
    await onRefresh();
    setAdding(false);
  };

  const updateStatus = async (m, status) => {
    await fetch(`${API}/milestones/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...m, status, actual_date: status === "completed" ? new Date().toISOString().split("T")[0] : null }),
    });
    onRefresh();
  };

  const remove = async (id) => {
    await fetch(`${API}/milestones/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const completed = milestones.filter(m => m.status === "completed").length;
  const total = milestones.length;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold">Milestones</h2>
          {total > 0 && <p className="text-gray-400 text-sm">{completed}/{total} completed ({total > 0 ? ((completed/total)*100).toFixed(0) : 0}%)</p>}
        </div>
        <button onClick={() => setShow(!show)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">
          + Add Milestone
        </button>
      </div>

      {show && (
        <div className="bg-slate-800 border border-slate-600 p-4 rounded-xl mb-4">
          <div className="grid grid-cols-3 gap-3">
            <input className="inp" placeholder="Milestone title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            <input type="date" className="inp" value={form.planned_date} onChange={e => setForm(f => ({ ...f, planned_date: e.target.value }))} />
            <input type="number" className="inp" placeholder="Weight (importance %)" min="1" max="100" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
          </div>
          <button onClick={add} disabled={adding} className="mt-3 bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm">
            {adding ? "Adding..." : "Add"}
          </button>
          <style>{`.inp{background:rgb(15 23 42);border:1px solid rgb(51 65 85);padding:8px 12px;border-radius:6px;color:white;outline:none;width:100%}.inp:focus{border-color:rgb(59 130 246)}`}</style>
        </div>
      )}

      {milestones.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-10 text-center">
          <p className="text-gray-400">No milestones yet. Add milestones to track key deliverables.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map(m => {
            const isDelayed = m.status !== "completed" && m.planned_date && new Date(m.planned_date) < new Date();
            return (
              <div key={m.id} className={`bg-slate-800 p-4 rounded-xl border-l-4 ${
                m.status === "completed" ? "border-green-500" : isDelayed ? "border-red-500" : "border-slate-600"
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateStatus(m, m.status === "completed" ? "pending" : "completed")}
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${
                        m.status === "completed" ? "border-green-400 bg-green-400" : "border-gray-500 hover:border-green-400"
                      }`}
                    >
                      {m.status === "completed" && <span className="text-white text-xs">✓</span>}
                    </button>
                    <div>
                      <p className={`font-medium ${m.status === "completed" ? "line-through text-gray-400" : ""}`}>{m.title}</p>
                      <div className="flex gap-3 text-xs text-gray-400 mt-0.5">
                        <span>Planned: {m.planned_date}</span>
                        {m.actual_date && <span className="text-green-400">Completed: {m.actual_date}</span>}
                        {isDelayed && <span className="text-red-400">Overdue</span>}
                        <span>Weight: {m.weight}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {m.status !== "completed" && (
                      <button onClick={() => updateStatus(m, "in-progress")} className={`text-xs px-2 py-1 rounded ${m.status === "in-progress" ? "bg-blue-600" : "bg-slate-700 hover:bg-slate-600"}`}>
                        In Progress
                      </button>
                    )}
                    <button onClick={() => remove(m.id)} className="text-gray-500 hover:text-red-400 text-sm">✕</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── DELAYS TAB ── */
function DelaysTab({ projectId, delays, onRefresh }) {
  const [form, setForm] = useState({ category: DELAY_CATEGORIES[0], description: "", impact_days: "", severity: "medium" });
  const [adding, setAdding] = useState(false);
  const [show, setShow] = useState(false);

  const add = async () => {
    if (!form.description || !form.impact_days) return;
    setAdding(true);
    await fetch(`${API}/projects/${projectId}/delays`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ category: DELAY_CATEGORIES[0], description: "", impact_days: "", severity: "medium" });
    setShow(false);
    await onRefresh();
    setAdding(false);
  };

  const remove = async (id) => {
    await fetch(`${API}/delays/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const totalImpact = delays.reduce((a, d) => a + Number(d.impact_days || 0), 0);

  const byCategory = delays.reduce((acc, d) => {
    acc[d.category] = (acc[d.category] || 0) + Number(d.impact_days || 0);
    return acc;
  }, {});

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-semibold">Delay Factors</h2>
          <p className="text-gray-400 text-sm">{delays.length} factors · {totalImpact} days total impact</p>
        </div>
        <button onClick={() => setShow(!show)} className="bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded-lg text-sm">
          + Log Delay Factor
        </button>
      </div>

      {show && (
        <div className="bg-slate-800 border border-orange-500/40 p-5 rounded-xl mb-6">
          <h3 className="font-medium mb-3 text-orange-300">Log New Delay Factor</h3>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Category</label>
              <select className="inp w-full" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {DELAY_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Severity</label>
              <select className="inp w-full" value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))}>
                {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-3">
            <label className="text-gray-400 text-xs mb-1 block">Description</label>
            <textarea className="inp w-full h-20 resize-none" placeholder="Describe the delay cause, what happened, and its context..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="mb-4">
            <label className="text-gray-400 text-xs mb-1 block">Impact (days added to timeline)</label>
            <input type="number" min="0" className="inp w-48" placeholder="0" value={form.impact_days} onChange={e => setForm(f => ({ ...f, impact_days: e.target.value }))} />
          </div>
          <button onClick={add} disabled={adding} className="bg-orange-600 hover:bg-orange-700 px-4 py-2 rounded text-sm">
            {adding ? "Logging..." : "Log Factor"}
          </button>
          <style>{`.inp{background:rgb(15 23 42);border:1px solid rgb(51 65 85);padding:8px 12px;border-radius:6px;color:white;outline:none}.inp:focus{border-color:rgb(59 130 246)}`}</style>
        </div>
      )}

      {/* CATEGORY BREAKDOWN */}
      {Object.keys(byCategory).length > 0 && (
        <div className="bg-slate-800 p-4 rounded-xl mb-4">
          <h3 className="text-sm font-medium text-gray-300 mb-3">Impact by Category</h3>
          <div className="space-y-2">
            {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, days]) => (
              <div key={cat} className="flex items-center gap-3">
                <span className="text-sm text-gray-300 w-48 truncate">{cat}</span>
                <div className="flex-1 bg-slate-700 h-2 rounded">
                  <div className="bg-orange-400 h-2 rounded" style={{ width: `${(days / totalImpact) * 100}%` }} />
                </div>
                <span className="text-orange-400 text-sm w-16 text-right">{days}d</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {delays.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-10 text-center">
          <p className="text-gray-400">No delay factors logged. Log causes as they arise to enable AI analysis.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {delays.map(d => {
            const sev = SEVERITIES.find(s => s.value === d.severity) || SEVERITIES[1];
            return (
              <div key={d.id} className="bg-slate-800 p-4 rounded-xl">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${sev.cls}`}>{sev.label}</span>
                      <span className="text-sm font-medium text-gray-200">{d.category}</span>
                      <span className="text-orange-400 text-sm font-medium">+{d.impact_days} days</span>
                    </div>
                    <p className="text-gray-300 text-sm">{d.description}</p>
                    <p className="text-gray-500 text-xs mt-1">{new Date(d.created_at).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => remove(d.id)} className="text-gray-500 hover:text-red-400 ml-3">✕</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── UPDATES TAB ── */
function UpdatesTab({ projectId, updates, project, onRefresh }) {
  const [form, setForm] = useState({ progress: project.progress || 0, note: "" });
  const [adding, setAdding] = useState(false);

  const add = async () => {
    setAdding(true);
    await fetch(`${API}/projects/${projectId}/updates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm(f => ({ ...f, note: "" }));
    await onRefresh();
    setAdding(false);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Progress Updates</h2>

      {/* LOG UPDATE */}
      <div className="bg-slate-800 border border-slate-600 p-5 rounded-xl mb-6">
        <h3 className="font-medium mb-3 text-gray-300">Log Progress Update</h3>
        <div className="grid grid-cols-3 gap-4 mb-3">
          <div className="col-span-1">
            <label className="text-gray-400 text-xs mb-1 block">New Progress %</label>
            <input
              type="number" min="0" max="100"
              className="w-full bg-slate-900 border border-slate-600 p-2 rounded outline-none focus:border-blue-500 text-white"
              value={form.progress}
              onChange={e => setForm(f => ({ ...f, progress: Number(e.target.value) }))}
            />
          </div>
          <div className="col-span-2">
            <label className="text-gray-400 text-xs mb-1 block">Update Note</label>
            <input
              className="w-full bg-slate-900 border border-slate-600 p-2 rounded outline-none focus:border-blue-500 text-white"
              placeholder="What was accomplished? Any blockers?"
              value={form.note}
              onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
            />
          </div>
        </div>
        <button onClick={add} disabled={adding} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm disabled:opacity-50">
          {adding ? "Saving..." : "Save Update"}
        </button>
      </div>

      {/* HISTORY */}
      {updates.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-10 text-center">
          <p className="text-gray-400">No updates logged yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {updates.map((u, i) => (
            <div key={u.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${i === 0 ? "bg-blue-400" : "bg-slate-600"}`} />
                {i < updates.length - 1 && <div className="w-0.5 flex-1 bg-slate-700 mt-1" />}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-medium text-sm">{u.progress}% progress</span>
                  <span className="text-gray-500 text-xs">{new Date(u.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
                {u.note && <p className="text-gray-300 text-sm">{u.note}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── AI ANALYSIS TAB ── */
function AITab({ analysis, analyzing, onRun }) {
  if (analyzing) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-400">Running AI analysis...</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="text-center py-20">
        <p className="text-2xl mb-3">AI Analysis</p>
        <p className="text-gray-400 mb-6">Get intelligent insights on delays, root causes, and recovery recommendations.</p>
        <button onClick={onRun} className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-xl font-medium transition">
          Run Analysis
        </button>
      </div>
    );
  }

  const { analysis: a, source } = analysis;

  const healthColors = {
    "critical": "bg-red-900 border-red-500 text-red-300",
    "at-risk": "bg-orange-900 border-orange-500 text-orange-300",
    "on-track": "bg-green-900 border-green-500 text-green-300",
    "ahead": "bg-blue-900 border-blue-500 text-blue-300",
  };

  const prioColors = { critical: "bg-red-700", high: "bg-orange-600", medium: "bg-yellow-600" };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">AI Analysis</h2>
          <p className="text-gray-400 text-sm">{source === "ai" ? "Powered by Claude AI" : "Rule-based analysis (set ANTHROPIC_API_KEY for AI)"}</p>
        </div>
        <button onClick={onRun} className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded text-sm">Refresh</button>
      </div>

      {/* HEALTH BANNER */}
      <div className={`border rounded-xl p-5 ${healthColors[a.overallHealth] || healthColors["on-track"]}`}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs uppercase tracking-wider mb-1">Overall Health</p>
            <h3 className="text-2xl font-bold capitalize">{a.overallHealth?.replace("-", " ")}</h3>
            <p className="text-sm mt-2 opacity-80">{a.summary}</p>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wider mb-1">Risk Score</p>
            <p className="text-3xl font-bold">{a.riskScore}</p>
            <p className="text-xs opacity-70">/ 100</p>
          </div>
        </div>
        {a.estimatedDelayDays > 0 && (
          <p className="mt-3 text-sm font-medium">Estimated additional delay: {a.estimatedDelayDays} days</p>
        )}
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 gap-5">
        {/* ROOT CAUSES */}
        <div className="bg-slate-800 p-5 rounded-xl">
          <h3 className="font-semibold mb-3">Root Causes Identified</h3>
          {a.rootCauses?.length > 0 ? (
            <ul className="space-y-2">
              {a.rootCauses.map((c, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="text-orange-400 mt-0.5">▸</span>
                  <span className="text-gray-300">{c}</span>
                </li>
              ))}
            </ul>
          ) : <p className="text-gray-400 text-sm">No root causes identified.</p>}
        </div>

        {/* RESOURCE RECOMMENDATIONS */}
        <div className="bg-slate-800 p-5 rounded-xl">
          <h3 className="font-semibold mb-3">Resource Recommendations</h3>
          {a.resourceRecommendations && (
            <div className="space-y-3">
              {Object.entries(a.resourceRecommendations).map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-gray-400 uppercase">{k}</p>
                  <p className="text-sm text-gray-200">{v}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* IMMEDIATE ACTIONS */}
      <div className="bg-slate-800 p-5 rounded-xl">
        <h3 className="font-semibold mb-3">Immediate Actions Required</h3>
        <div className="space-y-3">
          {a.immediateActions?.map((action, i) => (
            <div key={i} className="flex items-start gap-3 p-3 bg-slate-700/50 rounded-lg">
              <span className={`text-xs px-2 py-0.5 rounded mt-0.5 flex-shrink-0 ${prioColors[action.priority] || prioColors.medium}`}>
                {action.priority}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-200">{action.action}</p>
                <p className="text-xs text-gray-400 mt-0.5">Timeframe: {action.timeframe}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── HELPERS ── */
function MetricCard({ label, value, bar, barCls, sub, subCls }) {
  return (
    <div className="bg-slate-800 p-4 rounded-xl">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      {bar !== undefined && (
        <div className="w-full bg-slate-700 h-1.5 rounded mt-2">
          <div className={`h-1.5 rounded ${barCls}`} style={{ width: bar + "%" }} />
        </div>
      )}
      {sub && <p className={`text-xs mt-1.5 ${subCls || "text-gray-400"}`}>{sub}</p>}
    </div>
  );
}

function DetailRow({ label, value, className }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={`text-gray-200 text-right max-w-xs ${className || ""}`}>{value}</span>
    </div>
  );
}

/* ── EMPLOYEES TAB ── */
const EMP_CATEGORIES = ["unskilled","semi-skilled","skilled","supervisor","engineer","manager","it-professional","analyst","consultant","other"];
const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

function EmployeesTab({ projectId, project }) {
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState(null);
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterStatus, setFilterStatus] = useState("active");
  const [selected, setSelected] = useState(null); /* view detail modal */
  const [form, setForm] = useState({
    name:"", age:"", gender:"male", position:"", category:"unskilled",
    salary:"", salary_type:"daily", date_of_joining:"", phone:"",
    address:"", emergency_contact_name:"", emergency_contact_phone:"",
    emergency_contact_relation:"", contractor_name:"", national_id:"", blood_group:"", notes:""
  });
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const [emps, st] = await Promise.all([
      fetch(`${API}/projects/${projectId}/employees`).then(r=>r.json()),
      fetch(`${API}/projects/${projectId}/employees/stats`).then(r=>r.json()),
    ]);
    setEmployees(Array.isArray(emps) ? emps : []);
    setStats(st);
  };

  useEffect(()=>{ load(); },[projectId]);

  const setF = (k,v) => setForm(f=>({...f,[k]:v}));

  const save = async () => {
    if (!form.name || !form.position || !form.date_of_joining) return alert("Name, position and joining date required.");
    setSaving(true);
    const pid = editId ? `/employees/${editId}` : `/projects/${projectId}/employees`;
    const method = editId ? "PUT" : "POST";
    const code = editId ? undefined : `EMP-${projectId}-${String(employees.length+1).padStart(3,"0")}`;
    await fetch(`${API}${pid}`, {
      method, headers:{"Content-Type":"application/json"},
      body: JSON.stringify(editId ? form : {...form, employee_code: code}),
    });
    await load();
    setShow(false); setEditId(null);
    setForm({ name:"",age:"",gender:"male",position:"",category:"unskilled",salary:"",salary_type:"daily",date_of_joining:"",phone:"",address:"",emergency_contact_name:"",emergency_contact_phone:"",emergency_contact_relation:"",contractor_name:"",national_id:"",blood_group:"",notes:"" });
    setSaving(false);
  };

  const remove = async (id) => {
    if (!window.confirm("Remove this employee from the project?")) return;
    await fetch(`${API}/employees/${id}`,{method:"DELETE"});
    load();
  };

  const startEdit = (e) => {
    setEditId(e.id); setForm({...e}); setShow(true); setSelected(null);
  };

  const exportCSV = () => {
    const rows = filtered.map(e=>[
      e.employee_code,e.name,e.age,e.gender,e.position,e.category,
      e.salary,e.salary_type,e.date_of_joining,e.status,e.phone,
      e.address,e.emergency_contact_name,e.emergency_contact_phone,
      e.emergency_contact_relation,e.contractor_name,e.national_id,e.blood_group
    ]);
    const hdr = ["Emp Code","Name","Age","Gender","Position","Category","Salary","Salary Type","DOJ","Status","Phone","Address","Emergency Contact","EC Phone","EC Relation","Contractor","National ID","Blood Group"];
    const csv = [hdr,...rows].map(r=>r.map(v=>`"${v??''}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    a.download=`employees-project-${projectId}.csv`;a.click();
  };

  const filtered = employees.filter(e=>{
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.employee_code?.toLowerCase().includes(search.toLowerCase()) || e.position?.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === "all" || e.category === filterCat;
    const matchStatus = filterStatus === "all" || e.status === filterStatus;
    return matchSearch && matchCat && matchStatus;
  });

  const catCls = { unskilled:"bg-slate-700", "semi-skilled":"bg-blue-900", skilled:"bg-indigo-900", supervisor:"bg-purple-900", engineer:"bg-cyan-900", manager:"bg-green-900", "it-professional":"bg-teal-900", analyst:"bg-yellow-900", consultant:"bg-orange-900", other:"bg-gray-700" };
  const statusCls = { active:"text-green-400", inactive:"text-gray-400", "on-leave":"text-yellow-400", transferred:"text-blue-400", terminated:"text-red-400" };

  return (
    <div>
      {/* STATS ROW */}
      {stats && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-slate-800 p-4 rounded-xl"><p className="text-gray-400 text-xs">Total Registered</p><p className="text-2xl font-bold">{stats.total}</p></div>
          <div className="bg-slate-800 p-4 rounded-xl"><p className="text-gray-400 text-xs">Currently Active</p><p className="text-2xl font-bold text-green-400">{stats.active}</p></div>
          <div className="bg-slate-800 p-4 rounded-xl"><p className="text-gray-400 text-xs">Est. Monthly Bill</p><p className="text-2xl font-bold text-blue-400">${Math.round(stats.monthly_cost).toLocaleString()}</p></div>
          <div className="bg-slate-800 p-4 rounded-xl"><p className="text-gray-400 text-xs">Categories</p><p className="text-2xl font-bold">{Object.keys(stats.by_category||{}).length}</p></div>
        </div>
      )}

      {/* CONTROLS */}
      <div className="flex gap-3 mb-4 flex-wrap items-center">
        <input className="bg-slate-800 border border-slate-600 p-2 rounded text-sm outline-none focus:border-blue-500 w-56" placeholder="Search name / code / position..." value={search} onChange={e=>setSearch(e.target.value)} />
        <select className="bg-slate-800 border border-slate-600 p-2 rounded text-sm outline-none text-gray-300" value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {EMP_CATEGORIES.map(c=><option key={c} value={c} className="capitalize">{c}</option>)}
        </select>
        <select className="bg-slate-800 border border-slate-600 p-2 rounded text-sm outline-none text-gray-300" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
          {["all","active","inactive","on-leave","transferred","terminated"].map(s=><option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <span className="text-gray-400 text-sm">{filtered.length} shown</span>
        <div className="ml-auto flex gap-2">
          <button onClick={exportCSV} className="bg-green-700 hover:bg-green-600 px-3 py-2 rounded text-sm transition">Export CSV</button>
          <button onClick={()=>{setShow(!show);setEditId(null);}} className="bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded text-sm transition">+ Add Employee</button>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {show && (
        <div className="bg-slate-800 border border-blue-500/50 rounded-xl p-5 mb-5">
          <h3 className="font-medium mb-4 text-blue-300">{editId ? "Edit Employee" : "Register New Employee"}</h3>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <Inp label="Full Name *" value={form.name} onChange={v=>setF("name",v)} />
            <Inp label="Age" type="number" value={form.age} onChange={v=>setF("age",v)} />
            <Sel label="Gender" value={form.gender} onChange={v=>setF("gender",v)} options={["male","female","other"]} />
            <Inp label="Position / Job Title *" value={form.position} onChange={v=>setF("position",v)} />
            <Sel label="Category" value={form.category} onChange={v=>setF("category",v)} options={EMP_CATEGORIES} />
            <Inp label="Date of Joining *" type="date" value={form.date_of_joining} onChange={v=>setF("date_of_joining",v)} />
            <Inp label="Salary" type="number" value={form.salary} onChange={v=>setF("salary",v)} />
            <Sel label="Salary Type" value={form.salary_type} onChange={v=>setF("salary_type",v)} options={["daily","weekly","monthly"]} />
            <Sel label="Blood Group" value={form.blood_group} onChange={v=>setF("blood_group",v)} options={["","A+","A-","B+","B-","AB+","AB-","O+","O-"]} />
            <Inp label="Phone" value={form.phone} onChange={v=>setF("phone",v)} />
            <Inp label="Contractor Name" value={form.contractor_name} onChange={v=>setF("contractor_name",v)} />
            <Inp label="National ID (Aadhaar / PAN)" value={form.national_id} onChange={v=>setF("national_id",v)} />
          </div>
          <div className="grid grid-cols-1 gap-3 mb-3">
            <Inp label="Address" value={form.address} onChange={v=>setF("address",v)} />
          </div>
          <p className="text-xs text-gray-400 uppercase tracking-wider mb-2 mt-1">Emergency Contact</p>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Inp label="Contact Name" value={form.emergency_contact_name} onChange={v=>setF("emergency_contact_name",v)} />
            <Inp label="Contact Phone" value={form.emergency_contact_phone} onChange={v=>setF("emergency_contact_phone",v)} />
            <Inp label="Relation" value={form.emergency_contact_relation} onChange={v=>setF("emergency_contact_relation",v)} />
          </div>
          <div className="flex gap-3">
            <button onClick={save} disabled={saving} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm disabled:opacity-50">{saving?"Saving...":editId?"Update":"Register"}</button>
            <button onClick={()=>{setShow(false);setEditId(null);}} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm">Cancel</button>
          </div>
        </div>
      )}

      {/* TABLE */}
      {filtered.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-10 text-center"><p className="text-gray-400">No employees match the filter.</p></div>
      ) : (
        <div className="bg-slate-800 rounded-xl overflow-hidden">
          <div className="grid text-xs text-gray-400 uppercase tracking-wider p-3 border-b border-slate-700" style={{gridTemplateColumns:"6rem 1fr 5rem 8rem 7rem 5rem 5rem 4rem 5rem"}}>
            <span>Code</span><span>Name / Position</span><span>Age</span><span>Category</span><span>Salary</span><span>Joined</span><span>Blood</span><span>Status</span><span></span>
          </div>
          {filtered.map(e=>(
            <div key={e.id} className="grid p-3 border-b border-slate-700 items-center hover:bg-slate-700/30 transition" style={{gridTemplateColumns:"6rem 1fr 5rem 8rem 7rem 5rem 5rem 4rem 5rem"}}>
              <span className="text-xs text-gray-400 font-mono">{e.employee_code}</span>
              <div>
                <p className="font-medium text-sm">{e.name}</p>
                <p className="text-xs text-gray-400">{e.position}</p>
              </div>
              <span className="text-sm">{e.age}</span>
              <span className={`text-xs px-2 py-0.5 rounded capitalize ${catCls[e.category]||"bg-slate-700"}`}>{e.category}</span>
              <div>
                <p className="text-sm font-medium">₹{Number(e.salary).toLocaleString()}</p>
                <p className="text-xs text-gray-400">/{e.salary_type}</p>
              </div>
              <span className="text-xs text-gray-400">{e.date_of_joining}</span>
              <span className={`text-xs font-medium ${e.blood_group?"text-red-300":""}`}>{e.blood_group||"—"}</span>
              <span className={`text-xs capitalize ${statusCls[e.status]||"text-gray-400"}`}>{e.status}</span>
              <div className="flex gap-1">
                <button onClick={()=>setSelected(selected?.id===e.id?null:e)} className="text-blue-400 text-xs hover:underline">View</button>
                <button onClick={()=>startEdit(e)} className="text-gray-400 text-xs hover:text-white ml-1">Edit</button>
                <button onClick={()=>remove(e.id)} className="text-gray-500 text-xs hover:text-red-400 ml-1">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DETAIL MODAL */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 max-w-lg w-full border border-slate-600">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold">{selected.name}</h3>
                <p className="text-gray-400 text-sm">{selected.employee_code} · {selected.position}</p>
              </div>
              <button onClick={()=>setSelected(null)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm mb-4">
              {[["Age",selected.age],["Gender",selected.gender],["Blood Group",selected.blood_group||"—"],["Category",selected.category],["Status",selected.status],["Date of Joining",selected.date_of_joining],["Salary",`₹${Number(selected.salary).toLocaleString()} / ${selected.salary_type}`],["Phone",selected.phone||"—"],["National ID",selected.national_id||"—"],["Contractor",selected.contractor_name||"—"]].map(([l,v])=>(
                <div key={l}><span className="text-gray-400">{l}: </span><span className="text-gray-200 capitalize">{v}</span></div>
              ))}
            </div>
            {selected.address && <p className="text-sm text-gray-300 mb-3"><span className="text-gray-400">Address: </span>{selected.address}</p>}
            <div className="bg-red-900/30 border border-red-700/40 rounded-lg p-3">
              <p className="text-xs text-red-300 font-semibold mb-1">Emergency Contact</p>
              <p className="text-sm">{selected.emergency_contact_name||"—"} <span className="text-gray-400">({selected.emergency_contact_relation||"—"})</span></p>
              <p className="text-sm text-blue-300">{selected.emergency_contact_phone||"—"}</p>
            </div>
            {selected.notes && <p className="text-xs text-gray-400 mt-3">{selected.notes}</p>}
            <div className="flex gap-3 mt-4">
              <button onClick={()=>startEdit(selected)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm">Edit</button>
              <button onClick={()=>setSelected(null)} className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── ATTENDANCE TAB ── */
function AttendanceTab({ projectId, project }) {
  const today = new Date().toISOString().split("T")[0];
  const currentMonth = today.slice(0,7);
  const [date, setDate] = useState(today);
  const [month, setMonth] = useState(currentMonth);
  const [view, setView] = useState("mark"); /* mark | summary */
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState({}); /* {emp_id: {status, hours}} */
  const [summary, setSummary] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const STATUS_OPTS = ["present","absent","half-day","leave","holiday"];
  const STATUS_CLS = { present:"bg-green-700 text-green-100", absent:"bg-red-700 text-red-100", "half-day":"bg-yellow-700 text-yellow-100", leave:"bg-blue-700 text-blue-100", holiday:"bg-gray-600 text-gray-100" };

  const loadEmployees = async () => {
    const emps = await fetch(`${API}/projects/${projectId}/employees`).then(r=>r.json()).catch(()=>[]);
    setEmployees(Array.isArray(emps) ? emps.filter(e=>e.status==="active") : []);
  };

  const loadDayAttendance = async (d) => {
    const att = await fetch(`${API}/projects/${projectId}/attendance?date=${d}`).then(r=>r.json()).catch(()=>[]);
    const map = {};
    (Array.isArray(att)?att:[]).forEach(a=>{ map[a.employee_id] = {status:a.status, hours:a.hours_worked}; });
    setRecords(map);
  };

  const loadSummary = async (m) => {
    const data = await fetch(`${API}/projects/${projectId}/attendance/summary?month=${m}`).then(r=>r.json()).catch(()=>[]);
    setSummary(Array.isArray(data)?data:[]);
  };

  useEffect(()=>{ loadEmployees(); },[projectId]);
  useEffect(()=>{ if(view==="mark") loadDayAttendance(date); },[date,view]);
  useEffect(()=>{ if(view==="summary") loadSummary(month); },[month,view]);

  const setRecord = (empId, field, val) => setRecords(r=>({...r,[empId]:{...(r[empId]||{status:"present",hours:8}),[field]:val}}));

  const markAll = (status) => {
    const next = {};
    employees.forEach(e=>{ next[e.id]={status,hours:status==="absent"?0:status==="half-day"?4:8}; });
    setRecords(next);
  };

  const submitAttendance = async () => {
    setSaving(true);
    const recs = employees.map(e=>({ employee_id:e.id, status:(records[e.id]?.status)||"present", hours_worked:Number((records[e.id]?.hours)||8) }));
    await fetch(`${API}/projects/${projectId}/attendance/bulk`, {
      method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({date, records:recs}),
    });
    setSaved(true); setSaving(false);
    setTimeout(()=>setSaved(false),2000);
  };

  const presentCount = employees.filter(e=>(records[e.id]?.status||"present")==="present").length;
  const absentCount = employees.filter(e=>(records[e.id]?.status)==="absent").length;

  return (
    <div>
      <div className="flex gap-3 mb-5 items-center">
        <h2 className="text-xl font-semibold mr-2">Attendance</h2>
        <div className="flex bg-slate-800 p-1 rounded-lg">
          {["mark","summary"].map(v=>(
            <button key={v} onClick={()=>setView(v)} className={`px-4 py-1.5 rounded text-sm capitalize transition ${view===v?"bg-blue-600 text-white":"text-gray-400 hover:text-white"}`}>{v==="mark"?"Mark Attendance":"Monthly Summary"}</button>
          ))}
        </div>
      </div>

      {view === "mark" && (
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Date</label>
              <input type="date" className="bg-slate-800 border border-slate-600 p-2 rounded text-white outline-none focus:border-blue-500" value={date} onChange={e=>{setDate(e.target.value);setSaved(false);}} />
            </div>
            <div className="flex gap-2 mt-5">
              {["present","absent","leave","holiday"].map(s=>(
                <button key={s} onClick={()=>markAll(s)} className={`px-3 py-1.5 rounded text-xs capitalize transition ${STATUS_CLS[s]}`}>All {s}</button>
              ))}
            </div>
            <div className="ml-auto mt-5 flex items-center gap-3">
              {employees.length > 0 && <span className="text-sm text-gray-400">{presentCount} present · {absentCount} absent</span>}
              <button onClick={submitAttendance} disabled={saving||employees.length===0} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm disabled:opacity-50">
                {saving?"Saving...":saved?"Saved ✓":"Save Attendance"}
              </button>
            </div>
          </div>

          {employees.length === 0 ? (
            <div className="bg-slate-800 rounded-xl p-10 text-center"><p className="text-gray-400">No active employees registered. Add employees first.</p></div>
          ) : (
            <div className="bg-slate-800 rounded-xl overflow-hidden">
              <div className="grid text-xs text-gray-400 uppercase tracking-wider p-3 border-b border-slate-700" style={{gridTemplateColumns:"6rem 1fr 7rem 8rem 6rem"}}>
                <span>Code</span><span>Employee</span><span>Category</span><span>Status</span><span>Hours</span>
              </div>
              {employees.map(e=>{
                const rec = records[e.id] || {status:"present",hours:8};
                return (
                  <div key={e.id} className="grid p-3 border-b border-slate-700 items-center" style={{gridTemplateColumns:"6rem 1fr 7rem 8rem 6rem"}}>
                    <span className="text-xs text-gray-400 font-mono">{e.employee_code}</span>
                    <div><p className="text-sm font-medium">{e.name}</p><p className="text-xs text-gray-400">{e.position}</p></div>
                    <span className="text-xs text-gray-400 capitalize">{e.category}</span>
                    <select
                      className={`text-xs px-2 py-1 rounded outline-none w-28 ${STATUS_CLS[rec.status]||STATUS_CLS.present}`}
                      value={rec.status}
                      onChange={ev=>{
                        const s=ev.target.value;
                        setRecord(e.id,"status",s);
                        if(s==="absent") setRecord(e.id,"hours",0);
                        else if(s==="half-day") setRecord(e.id,"hours",4);
                        else setRecord(e.id,"hours",8);
                      }}
                    >
                      {STATUS_OPTS.map(s=><option key={s} value={s} className="bg-slate-800 text-white capitalize">{s}</option>)}
                    </select>
                    <input type="number" min="0" max="12" step="0.5"
                      className="bg-slate-700 border border-slate-600 p-1 rounded text-sm w-16 outline-none text-white"
                      value={rec.hours}
                      onChange={ev=>setRecord(e.id,"hours",ev.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {view === "summary" && (
        <div>
          <div className="flex items-center gap-4 mb-4">
            <div>
              <label className="text-gray-400 text-xs block mb-1">Month</label>
              <input type="month" className="bg-slate-800 border border-slate-600 p-2 rounded text-white outline-none focus:border-blue-500" value={month} onChange={e=>setMonth(e.target.value)} />
            </div>
            {summary.length > 0 && (
              <div className="ml-auto flex gap-4 text-sm">
                <span className="text-gray-400">Total payroll: <span className="text-green-400 font-semibold">₹{summary.reduce((a,r)=>a+(r.payable_salary||0),0).toLocaleString()}</span></span>
              </div>
            )}
          </div>
          {summary.length === 0 ? (
            <div className="bg-slate-800 rounded-xl p-10 text-center"><p className="text-gray-400">No attendance data for this month.</p></div>
          ) : (
            <div className="bg-slate-800 rounded-xl overflow-hidden">
              <div className="grid text-xs text-gray-400 uppercase tracking-wider p-3 border-b border-slate-700" style={{gridTemplateColumns:"6rem 1fr 7rem 4rem 4rem 4rem 4rem 6rem 7rem"}}>
                <span>Code</span><span>Employee</span><span>Category</span><span>Pres.</span><span>Abs.</span><span>Half</span><span>Leave</span><span>Hours</span><span>Payable</span>
              </div>
              {summary.map(r=>(
                <div key={r.id} className="grid p-3 border-b border-slate-700 items-center text-sm" style={{gridTemplateColumns:"6rem 1fr 7rem 4rem 4rem 4rem 4rem 6rem 7rem"}}>
                  <span className="text-xs text-gray-400 font-mono">{r.employee_code}</span>
                  <div><p className="font-medium">{r.name}</p><p className="text-xs text-gray-400">{r.position}</p></div>
                  <span className="text-xs text-gray-400 capitalize">{r.category}</span>
                  <span className="text-green-400 font-medium">{r.present_days}</span>
                  <span className="text-red-400">{r.absent_days}</span>
                  <span className="text-yellow-400">{r.half_days}</span>
                  <span className="text-blue-400">{r.leave_days}</span>
                  <span className="text-gray-300">{r.total_hours}h</span>
                  <span className="text-green-300 font-semibold">₹{(r.payable_salary||0).toLocaleString()}</span>
                </div>
              ))}
              <div className="grid p-3 bg-slate-700/50 text-sm font-semibold" style={{gridTemplateColumns:"6rem 1fr 7rem 4rem 4rem 4rem 4rem 6rem 7rem"}}>
                <span className="col-span-2 text-gray-300">Totals</span>
                <span></span>
                <span className="text-green-400">{summary.reduce((a,r)=>a+r.present_days,0)}</span>
                <span className="text-red-400">{summary.reduce((a,r)=>a+r.absent_days,0)}</span>
                <span className="text-yellow-400">{summary.reduce((a,r)=>a+r.half_days,0)}</span>
                <span className="text-blue-400">{summary.reduce((a,r)=>a+r.leave_days,0)}</span>
                <span className="text-gray-300">{summary.reduce((a,r)=>a+r.total_hours,0)}h</span>
                <span className="text-green-300">₹{summary.reduce((a,r)=>a+(r.payable_salary||0),0).toLocaleString()}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Inp({label,value,onChange,type="text"}) {
  return (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}</label>
      <input type={type} className="w-full bg-slate-900 border border-slate-600 p-2 rounded text-white outline-none focus:border-blue-500 text-sm" value={value||""} onChange={e=>onChange(e.target.value)} />
    </div>
  );
}
function Sel({label,value,onChange,options}) {
  return (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}</label>
      <select className="w-full bg-slate-900 border border-slate-600 p-2 rounded text-white outline-none focus:border-blue-500 text-sm capitalize" value={value||""} onChange={e=>onChange(e.target.value)}>
        {options.map(o=><option key={o} value={o} className="capitalize">{o}</option>)}
      </select>
    </div>
  );
}
