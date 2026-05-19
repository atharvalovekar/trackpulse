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

const SECTION_STYLE = {
  background: "#0d1117",
  border: "1px solid #1e2537",
  borderRadius: "10px",
  padding: "24px",
  marginBottom: "16px",
};

const INP = {
  width: "100%",
  background: "#07090f",
  border: "1px solid #1e2537",
  borderRadius: "8px",
  padding: "10px 14px",
  color: "#e2e8f0",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
};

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
      const data = await fetch(API + "/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, user_id: user.id }),
      }).then(r => r.json());
      if (data.ok) { refresh(); navigate(`/projects/${data.id}`); }
      else setError(data.message || "Failed to create project.");
    } catch {
      setError("Network error. Is the backend running?");
    }
    setSaving(false);
  };

  return (
    <div style={{ maxWidth: "760px" }}>
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "22px", fontWeight: "700", color: "#e2e8f0", marginBottom: "4px" }}>
          Create New Project
        </h1>
        <p style={{ fontSize: "13px", color: "#64748b" }}>
          Set up a project to track milestones, delays, and resources.
        </p>
      </div>

      {error && (
        <div style={{
          background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)",
          borderRadius: "8px", padding: "12px 16px", marginBottom: "16px",
          color: "#fca5a5", fontSize: "13px",
        }}>
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div style={SECTION_STYLE}>
        <SectionTitle>Basic Information</SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <Field label="Project Name *">
            <input style={INP} placeholder="e.g. Highway Bridge Construction Phase 2"
              value={form.name} onChange={e => set("name", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
            <Field label="Category">
              <select style={INP} value={form.category} onChange={e => set("category", e.target.value)}>
                {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="Client / Customer">
              <input style={INP} placeholder="Organization or customer name"
                value={form.customer} onChange={e => set("customer", e.target.value)}
                onFocus={e => e.target.style.borderColor = "#5b6cf9"}
                onBlur={e => e.target.style.borderColor = "#1e2537"} />
            </Field>
          </div>
          <Field label="Description">
            <textarea style={{ ...INP, height: "90px", resize: "vertical" }}
              placeholder="Describe the project, its goals, scope, and key stakeholders..."
              value={form.description} onChange={e => set("description", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
        </div>
      </div>

      {/* Timeline */}
      <div style={SECTION_STYLE}>
        <SectionTitle>Timeline</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <Field label="Start Date *">
            <input type="date" style={INP} value={form.start_date} onChange={e => set("start_date", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
          <Field label="End Date / Deadline *">
            <input type="date" style={INP} value={form.end_date} onChange={e => set("end_date", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
        </div>
      </div>

      {/* Resources */}
      <div style={SECTION_STYLE}>
        <SectionTitle>Resources</SectionTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <Field label="Total Budget ($)">
            <input type="number" style={INP} placeholder="0.00" min="0"
              value={form.budget} onChange={e => set("budget", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
          <Field label="Workforce Required (people)">
            <input type="number" style={INP} placeholder="0" min="0"
              value={form.workforce_required} onChange={e => set("workforce_required", e.target.value)}
              onFocus={e => e.target.style.borderColor = "#5b6cf9"}
              onBlur={e => e.target.style.borderColor = "#1e2537"} />
          </Field>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: "12px" }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: "10px 20px",
            background: "transparent",
            border: "1px solid #1e2537",
            borderRadius: "8px",
            color: "#94a3b8",
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
        <button
          onClick={createProject}
          disabled={saving}
          style={{
            padding: "10px 24px",
            background: saving ? "#3a4499" : "linear-gradient(135deg, #5b6cf9, #4f5fe8)",
            border: "none",
            borderRadius: "8px",
            color: "white",
            fontSize: "13px",
            fontWeight: "600",
            cursor: saving ? "not-allowed" : "pointer",
          }}
        >
          {saving ? "Creating…" : "Create Project →"}
        </button>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <p style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", letterSpacing: "0.08em", marginBottom: "16px" }}>
      {children.toUpperCase()}
    </p>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display: "block", fontSize: "12px", fontWeight: "500", color: "#94a3b8", marginBottom: "6px", letterSpacing: "0.02em" }}>
        {label}
      </label>
      {children}
    </div>
  );
}
