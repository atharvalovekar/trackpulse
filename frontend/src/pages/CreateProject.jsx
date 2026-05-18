import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

const CATEGORIES = [
  { value: "software", label: "Software / IT" },
  { value: "construction", label: "Construction" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "logistics", label: "Logistics / Supply Chain" },
  { value: "research", label: "Research & Development" },
  { value: "healthcare", label: "Healthcare" },
  { value: "government", label: "Government / Public Sector" },
  { value: "finance", label: "Finance" },
  { value: "other", label: "Other" },
];

export default function CreateProject({ user, refresh }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", description: "", category: "software",
    start_date: "", end_date: "", budget: "", workforce_required: "", customer: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const createProject = async () => {
    if (!form.name || !form.start_date || !form.end_date) {
      setError("Project name, start date and end date are required.");
      return;
    }
    if (new Date(form.end_date) <= new Date(form.start_date)) {
      setError("End date must be after start date.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const res = await fetch(API + "/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, user_id: user.id }),
      });
      const data = await res.json();
      if (data.ok) {
        refresh();
        navigate(`/projects/${data.id}`);
      } else {
        setError(data.message || "Failed to create project.");
      }
    } catch {
      setError("Network error. Is the backend running?");
    }
    setSaving(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Project</h1>
        <p className="text-gray-400 mt-1">Set up a project to track progress, delays and resources.</p>
      </div>

      <div className="bg-slate-800 p-8 rounded-2xl max-w-3xl border border-slate-700">
        {error && <p className="text-red-400 text-sm mb-6 bg-red-900/30 p-3 rounded">{error}</p>}

        {/* Project Name */}
        <Section title="Basic Information">
          <Field label="Project Name *">
            <input
              className="input"
              placeholder="e.g. Highway Bridge Construction Phase 2"
              value={form.name}
              onChange={e => set("name", e.target.value)}
            />
          </Field>

          <Field label="Category">
            <select className="input" value={form.category} onChange={e => set("category", e.target.value)}>
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </Field>

          <Field label="Description">
            <textarea
              className="input h-24 resize-none"
              placeholder="Describe the project, its goals, scope, and key stakeholders..."
              value={form.description}
              onChange={e => set("description", e.target.value)}
            />
          </Field>

          <Field label="Client / Customer">
            <input
              className="input"
              placeholder="Organization or customer name"
              value={form.customer}
              onChange={e => set("customer", e.target.value)}
            />
          </Field>
        </Section>

        {/* Timeline */}
        <Section title="Timeline">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Date *">
              <input type="date" className="input" value={form.start_date} onChange={e => set("start_date", e.target.value)} />
            </Field>
            <Field label="End Date / Deadline *">
              <input type="date" className="input" value={form.end_date} onChange={e => set("end_date", e.target.value)} />
            </Field>
          </div>
        </Section>

        {/* Resources */}
        <Section title="Resources" last>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Total Budget ($)">
              <input
                type="number"
                className="input"
                placeholder="0.00"
                min="0"
                value={form.budget}
                onChange={e => set("budget", e.target.value)}
              />
            </Field>
            <Field label="Workforce Required (people)">
              <input
                type="number"
                className="input"
                placeholder="0"
                min="0"
                value={form.workforce_required}
                onChange={e => set("workforce_required", e.target.value)}
              />
            </Field>
          </div>
        </Section>

        {/* Buttons */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={() => navigate(-1)}
            className="px-5 py-2 rounded-lg border border-slate-600 text-gray-300 hover:bg-slate-700 transition text-sm"
          >
            Cancel
          </button>
          <button
            onClick={createProject}
            disabled={saving}
            className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition font-medium text-sm disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Project"}
          </button>
        </div>
      </div>

      <style>{`.input { width: 100%; background: rgb(15 23 42); border: 1px solid rgb(51 65 85); padding: 10px 12px; border-radius: 8px; color: white; outline: none; } .input:focus { border-color: rgb(59 130 246); box-shadow: 0 0 0 2px rgba(59,130,246,0.2); }`}</style>
    </div>
  );
}

function Section({ title, children, last }) {
  return (
    <div className={last ? "mb-0" : "mb-8 pb-8 border-b border-slate-700"}>
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">{title}</h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-gray-400 text-sm mb-1.5 block">{label}</label>
      {children}
    </div>
  );
}
