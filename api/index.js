const express = require("express");
const Database = require("better-sqlite3");
const cors = require("cors");

let Anthropic;
try { Anthropic = require("@anthropic-ai/sdk"); } catch (_) { Anthropic = null; }

const app = express();
app.use(express.json());
app.use(cors());

const path = require("path");
const fs = require("fs");

let DB_PATH;
if (process.env.VERCEL) {
  DB_PATH = "/tmp/db.sqlite";
  if (!fs.existsSync(DB_PATH)) {
    const seed = path.join(__dirname, "..", "data", "seed.sqlite");
    if (fs.existsSync(seed)) fs.copyFileSync(seed, DB_PATH);
  }
} else {
  DB_PATH = path.join(__dirname, "..", "backend", "db.sqlite");
}
const db = new Database(DB_PATH);

/* ─── DB SETUP ─── */
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT DEFAULT 'User',
    role TEXT DEFAULT 'pm',
    org_name TEXT DEFAULT '',
    org_type TEXT DEFAULT 'private',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT,
    description TEXT DEFAULT '',
    category TEXT DEFAULT 'software',
    start_date TEXT,
    end_date TEXT,
    budget REAL DEFAULT 0,
    budget_used REAL DEFAULT 0,
    workforce_required INTEGER DEFAULT 0,
    workforce_current INTEGER DEFAULT 0,
    progress INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    customer TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    title TEXT,
    planned_date TEXT,
    actual_date TEXT,
    status TEXT DEFAULT 'pending',
    weight INTEGER DEFAULT 10,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  );
  CREATE TABLE IF NOT EXISTS delay_factors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    category TEXT,
    description TEXT,
    impact_days INTEGER DEFAULT 0,
    severity TEXT DEFAULT 'medium',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  );
  CREATE TABLE IF NOT EXISTS project_updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    progress INTEGER,
    note TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  );
  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    project_id INTEGER,
    title TEXT,
    message TEXT,
    type TEXT DEFAULT 'info',
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    employee_code TEXT,
    name TEXT,
    age INTEGER,
    gender TEXT DEFAULT 'male',
    position TEXT,
    category TEXT DEFAULT 'unskilled',
    salary REAL DEFAULT 0,
    salary_type TEXT DEFAULT 'daily',
    date_of_joining TEXT,
    date_of_leaving TEXT,
    status TEXT DEFAULT 'active',
    phone TEXT DEFAULT '',
    address TEXT DEFAULT '',
    emergency_contact_name TEXT DEFAULT '',
    emergency_contact_phone TEXT DEFAULT '',
    emergency_contact_relation TEXT DEFAULT '',
    contractor_name TEXT DEFAULT '',
    national_id TEXT DEFAULT '',
    blood_group TEXT DEFAULT '',
    notes TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  );
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER,
    project_id INTEGER,
    date TEXT,
    status TEXT DEFAULT 'present',
    hours_worked REAL DEFAULT 8,
    notes TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (project_id) REFERENCES projects(id),
    UNIQUE(employee_id, date)
  );
`);

/* run migrations silently */
const migrations = [
  "ALTER TABLE projects ADD COLUMN description TEXT DEFAULT ''",
  "ALTER TABLE projects ADD COLUMN category TEXT DEFAULT 'software'",
  "ALTER TABLE projects ADD COLUMN start_date TEXT",
  "ALTER TABLE projects ADD COLUMN end_date TEXT",
  "ALTER TABLE projects ADD COLUMN budget REAL DEFAULT 0",
  "ALTER TABLE projects ADD COLUMN budget_used REAL DEFAULT 0",
  "ALTER TABLE projects ADD COLUMN workforce_required INTEGER DEFAULT 0",
  "ALTER TABLE projects ADD COLUMN workforce_current INTEGER DEFAULT 0",
  "ALTER TABLE projects ADD COLUMN customer TEXT DEFAULT ''",
  "ALTER TABLE projects ADD COLUMN updated_at TEXT",
  "ALTER TABLE users ADD COLUMN name TEXT DEFAULT 'User'",
  "ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'pm'",
  "ALTER TABLE users ADD COLUMN org_name TEXT DEFAULT ''",
  "ALTER TABLE users ADD COLUMN org_type TEXT DEFAULT 'private'",
];
migrations.forEach(sql => { try { db.exec(sql); } catch (_) {} });

const ai = (Anthropic && process.env.ANTHROPIC_API_KEY)
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

/* ─── HELPERS ─── */
function pushNotification(userId, projectId, title, message, type) {
  db.prepare("INSERT INTO notifications(user_id,project_id,title,message,type) VALUES(?,?,?,?,?)")
    .run(userId, projectId, title, message, type);
}

function computeDelayDays(project) {
  if (!project.end_date) return 0;
  const today = new Date();
  const deadline = new Date(project.end_date);
  if (today <= deadline) return 0;
  return Math.floor((today - deadline) / (1000 * 60 * 60 * 24));
}

/* ─── AUTH ─── */
app.post("/signup", (req, res) => {
  const { email, password, name, role, org_name, org_type } = req.body;
  try {
    const info = db.prepare("INSERT INTO users(email,password,name,role,org_name,org_type) VALUES(?,?,?,?,?,?)")
      .run(email, password, name || "User", role || "pm", org_name || "", org_type || "private");
    res.json({ ok: true, user: { id: info.lastInsertRowid, email, name: name || "User", role: role || "pm", org_name: org_name || "", org_type: org_type || "private" } });
  } catch {
    res.json({ ok: false, message: "Email already registered" });
  }
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT id,email,name,role,org_name,org_type FROM users WHERE email=? AND password=?").get(email, password);
  if (user) res.json({ ok: true, user });
  else res.json({ ok: false, message: "Invalid credentials" });
});

app.put("/users/:id", (req, res) => {
  const { name, role, org_name, org_type } = req.body;
  db.prepare("UPDATE users SET name=?,role=?,org_name=?,org_type=? WHERE id=?").run(name, role, org_name, org_type, req.params.id);
  const u = db.prepare("SELECT id,email,name,role,org_name,org_type FROM users WHERE id=?").get(req.params.id);
  res.json({ ok: true, user: u });
});

/* ─── PROJECTS ─── */
app.get("/projects/:user_id", (req, res) => {
  res.json(db.prepare("SELECT * FROM projects WHERE user_id=? ORDER BY updated_at DESC").all(req.params.user_id));
});

app.get("/project/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM projects WHERE id=?").get(req.params.id);
  if (!row) return res.json({ ok: false, message: "Not found" });
  res.json(row);
});

app.post("/projects", (req, res) => {
  const { user_id, name, description, category, start_date, end_date, budget, workforce_required, customer } = req.body;
  try {
    const info = db.prepare(`INSERT INTO projects(user_id,name,description,category,start_date,end_date,budget,workforce_required,customer,progress,status) VALUES(?,?,?,?,?,?,?,?,?,0,'active')`)
      .run(user_id, name, description || "", category || "software", start_date || null, end_date || null, budget || 0, workforce_required || 0, customer || "");
    pushNotification(user_id, info.lastInsertRowid, "Project Created", `${name} has been created successfully.`, "success");
    res.json({ ok: true, id: info.lastInsertRowid });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
});

app.post("/add", (req, res) => {
  const { name, progress, status, user_id, description, category, start_date, end_date, budget, workforce_required, customer } = req.body;
  try {
    const info = db.prepare(`INSERT INTO projects(user_id,name,description,category,start_date,end_date,budget,workforce_required,customer,progress,status) VALUES(?,?,?,?,?,?,?,?,?,?,?)`)
      .run(user_id, name, description || "", category || "software", start_date || null, end_date || null, budget || 0, workforce_required || 0, customer || "", progress || 0, status || "active");
    res.json({ ok: true, id: info.lastInsertRowid });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
});

app.put("/projects/:id", (req, res) => {
  const { name, description, category, start_date, end_date, budget, budget_used, workforce_required, workforce_current, progress, status, customer } = req.body;
  const old = db.prepare("SELECT user_id, progress AS old_progress FROM projects WHERE id=?").get(req.params.id);
  if (!old) return res.json({ ok: false, message: "Not found" });
  try {
    db.prepare(`UPDATE projects SET name=?,description=?,category=?,start_date=?,end_date=?,budget=?,budget_used=?,workforce_required=?,workforce_current=?,progress=?,status=?,customer=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`)
      .run(name, description, category, start_date, end_date, budget, budget_used, workforce_required, workforce_current, progress, status, customer, req.params.id);
    const newProg = Number(progress);
    if (newProg < 30 && Number(old.old_progress) >= 30)
      pushNotification(old.user_id, req.params.id, "Critical Risk Alert", `${name} has dropped to critical risk level (${newProg}%).`, "critical");
    if (newProg > Number(old.old_progress) + 20)
      pushNotification(old.user_id, req.params.id, "Progress Update", `${name} progress jumped to ${newProg}%.`, "success");
    res.json({ ok: true });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
});

app.delete("/projects/:id", (req, res) => {
  db.prepare("DELETE FROM projects WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

/* ─── MILESTONES ─── */
app.get("/projects/:id/milestones", (req, res) => {
  res.json(db.prepare("SELECT * FROM milestones WHERE project_id=? ORDER BY planned_date ASC").all(req.params.id));
});

app.post("/projects/:id/milestones", (req, res) => {
  const { title, planned_date, weight } = req.body;
  const info = db.prepare("INSERT INTO milestones(project_id,title,planned_date,weight) VALUES(?,?,?,?)").run(req.params.id, title, planned_date, weight || 10);
  res.json({ ok: true, id: info.lastInsertRowid });
});

app.put("/milestones/:id", (req, res) => {
  const { title, planned_date, actual_date, status, weight } = req.body;
  db.prepare("UPDATE milestones SET title=?,planned_date=?,actual_date=?,status=?,weight=? WHERE id=?").run(title, planned_date, actual_date || null, status, weight, req.params.id);
  res.json({ ok: true });
});

app.delete("/milestones/:id", (req, res) => {
  db.prepare("DELETE FROM milestones WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

/* ─── DELAY FACTORS ─── */
app.get("/projects/:id/delays", (req, res) => {
  res.json(db.prepare("SELECT * FROM delay_factors WHERE project_id=? ORDER BY created_at DESC").all(req.params.id));
});

app.post("/projects/:id/delays", (req, res) => {
  const { category, description, impact_days, severity } = req.body;
  const p = db.prepare("SELECT user_id, name FROM projects WHERE id=?").get(req.params.id);
  const info = db.prepare("INSERT INTO delay_factors(project_id,category,description,impact_days,severity) VALUES(?,?,?,?,?)").run(req.params.id, category, description, impact_days || 0, severity || "medium");
  if (p) pushNotification(p.user_id, req.params.id, "Delay Factor Logged", `New ${severity || "medium"} delay logged for ${p.name}: ${category}.`, severity === "critical" ? "critical" : "warning");
  res.json({ ok: true, id: info.lastInsertRowid });
});

app.delete("/delays/:id", (req, res) => {
  db.prepare("DELETE FROM delay_factors WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

/* ─── PROJECT UPDATES ─── */
app.get("/projects/:id/updates", (req, res) => {
  res.json(db.prepare("SELECT * FROM project_updates WHERE project_id=? ORDER BY created_at DESC LIMIT 20").all(req.params.id));
});

app.post("/projects/:id/updates", (req, res) => {
  const { progress, note } = req.body;
  const info = db.prepare("INSERT INTO project_updates(project_id,progress,note) VALUES(?,?,?)").run(req.params.id, progress, note || "");
  db.prepare("UPDATE projects SET progress=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(progress, req.params.id);
  res.json({ ok: true, id: info.lastInsertRowid });
});

/* ─── NOTIFICATIONS ─── */
app.get("/notifications/:user_id", (req, res) => {
  res.json(db.prepare("SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50").all(req.params.user_id));
});

app.put("/notifications/:id/read", (req, res) => {
  db.prepare("UPDATE notifications SET is_read=1 WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

app.put("/notifications/user/:user_id/read-all", (req, res) => {
  db.prepare("UPDATE notifications SET is_read=1 WHERE user_id=?").run(req.params.user_id);
  res.json({ ok: true });
});

/* ─── AI ANALYSIS ─── */
app.post("/ai/analyze/:project_id", async (req, res) => {
  const pid = req.params.project_id;
  const project = db.prepare("SELECT * FROM projects WHERE id=?").get(pid);
  if (!project) return res.json({ ok: false, message: "Project not found" });

  const delays = db.prepare("SELECT * FROM delay_factors WHERE project_id=?").all(pid);
  const milestones = db.prepare("SELECT * FROM milestones WHERE project_id=?").all(pid);
  const updates = db.prepare("SELECT * FROM project_updates WHERE project_id=? ORDER BY created_at DESC LIMIT 10").all(pid);

  const delayDays = computeDelayDays(project);
  const budgetUtil = project.budget > 0 ? ((project.budget_used / project.budget) * 100).toFixed(1) : "N/A";
  const completedMilestones = milestones.filter(m => m.status === "completed").length;
  const totalMilestones = milestones.length;

  if (!ai) {
    return res.json({ ok: true, analysis: generateRuleBasedAnalysis(project, delays, delayDays, budgetUtil, completedMilestones, totalMilestones), source: "rules" });
  }

  const prompt = `You are a project management AI expert. Analyze this project and provide actionable recommendations.

PROJECT: ${project.name}
Category: ${project.category}
Progress: ${project.progress}%
Status: ${project.status}
Start: ${project.start_date || "Not set"} | End: ${project.end_date || "Not set"}
Days overdue: ${delayDays}
Budget: $${project.budget} | Used: $${project.budget_used} (${budgetUtil}%)
Workforce: ${project.workforce_current}/${project.workforce_required} required
Milestones: ${completedMilestones}/${totalMilestones} completed

DELAY FACTORS (${delays.length} total):
${delays.map(d => `- [${d.severity.toUpperCase()}] ${d.category}: ${d.description} (${d.impact_days} days impact)`).join("\n") || "None logged"}

RECENT UPDATES:
${updates.map(u => `- Progress ${u.progress}%: ${u.note}`).join("\n") || "No updates"}

Respond with a JSON object (no markdown):
{
  "overallHealth": "critical|at-risk|on-track|ahead",
  "estimatedDelayDays": number,
  "rootCauses": ["cause1", "cause2", "cause3"],
  "immediateActions": [{"action": "...", "priority": "critical|high|medium", "timeframe": "..."}],
  "resourceRecommendations": {"workforce": "...", "budget": "...", "timeline": "..."},
  "riskScore": number (0-100),
  "summary": "2-3 sentence plain English summary"
}`;

  try {
    const msg = await ai.messages.create({ model: "claude-sonnet-4-6", max_tokens: 1024, messages: [{ role: "user", content: prompt }] });
    const text = msg.content[0].text.trim();
    const analysis = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    res.json({ ok: true, analysis, source: "ai" });
  } catch {
    res.json({ ok: true, analysis: generateRuleBasedAnalysis(project, delays, delayDays, budgetUtil, completedMilestones, totalMilestones), source: "rules" });
  }
});

function generateRuleBasedAnalysis(project, delays, delayDays, budgetUtil, completedMilestones, totalMilestones) {
  const prog = Number(project.progress);
  const health = prog < 30 ? "critical" : prog < 60 ? "at-risk" : prog < 85 ? "on-track" : "ahead";
  const riskScore = Math.min(100, Math.max(0, 100 - prog + (delayDays * 2) + (delays.filter(d => d.severity === "critical").length * 15)));
  const causeCategories = {};
  delays.forEach(d => { causeCategories[d.category] = (causeCategories[d.category] || 0) + d.impact_days; });
  const rootCauses = Object.entries(causeCategories).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([cat, days]) => `${cat} (${days} days total impact)`);
  if (rootCauses.length === 0 && prog < 70) rootCauses.push("Insufficient progress tracking", "Unclear milestones");
  const actions = [];
  if (prog < 30) actions.push({ action: "Initiate emergency resource mobilization", priority: "critical", timeframe: "Immediately" });
  if (delayDays > 0) actions.push({ action: `Address ${delayDays}-day overdue deadline — replan timeline`, priority: "critical", timeframe: "This week" });
  if (project.workforce_current < project.workforce_required) actions.push({ action: `Hire ${project.workforce_required - project.workforce_current} more team members`, priority: "high", timeframe: "2 weeks" });
  if (budgetUtil !== "N/A" && Number(budgetUtil) > 80) actions.push({ action: "Review and tighten budget allocation", priority: "high", timeframe: "1 week" });
  if (totalMilestones === 0) actions.push({ action: "Define measurable milestones to track progress", priority: "medium", timeframe: "3 days" });
  if (actions.length === 0) actions.push({ action: "Continue current strategy with weekly reviews", priority: "medium", timeframe: "Ongoing" });
  return {
    overallHealth: health,
    estimatedDelayDays: delayDays + delays.reduce((a, d) => a + d.impact_days, 0),
    rootCauses,
    immediateActions: actions,
    resourceRecommendations: {
      workforce: project.workforce_current < project.workforce_required ? `Increase team by ${project.workforce_required - project.workforce_current} members` : "Workforce adequate",
      budget: budgetUtil !== "N/A" && Number(budgetUtil) > 90 ? "Budget critically overrun — request additional funding" : "Budget within acceptable range",
      timeline: delayDays > 0 ? `Revise deadline — currently ${delayDays} days overdue` : "Timeline on track",
    },
    riskScore,
    summary: `${project.name} is ${health.replace("-", " ")} with ${prog}% progress. ${delayDays > 0 ? `The project is ${delayDays} days overdue.` : "The project is within its deadline."} ${delays.length} delay factor(s) have been logged requiring attention.`,
  };
}

/* ─── EMPLOYEES ─── */
app.get("/projects/:id/employees", (req, res) => {
  res.json(db.prepare("SELECT * FROM employees WHERE project_id=? ORDER BY category, name").all(req.params.id));
});

app.get("/employees/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM employees WHERE id=?").get(req.params.id);
  if (!row) return res.json({ ok: false, message: "Not found" });
  res.json(row);
});

app.post("/projects/:id/employees", (req, res) => {
  const { employee_code, name, age, gender, position, category, salary, salary_type, date_of_joining, phone, address, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, contractor_name, national_id, blood_group, notes } = req.body;
  try {
    const info = db.prepare(`INSERT INTO employees(project_id,employee_code,name,age,gender,position,category,salary,salary_type,date_of_joining,phone,address,emergency_contact_name,emergency_contact_phone,emergency_contact_relation,contractor_name,national_id,blood_group,notes) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(req.params.id, employee_code, name, age, gender || "male", position, category || "unskilled", salary || 0, salary_type || "daily", date_of_joining, phone || "", address || "", emergency_contact_name || "", emergency_contact_phone || "", emergency_contact_relation || "", contractor_name || "", national_id || "", blood_group || "", notes || "");
    res.json({ ok: true, id: info.lastInsertRowid });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
});

app.put("/employees/:id", (req, res) => {
  const { name, age, gender, position, category, salary, salary_type, date_of_joining, date_of_leaving, status, phone, address, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, contractor_name, national_id, blood_group, notes } = req.body;
  db.prepare(`UPDATE employees SET name=?,age=?,gender=?,position=?,category=?,salary=?,salary_type=?,date_of_joining=?,date_of_leaving=?,status=?,phone=?,address=?,emergency_contact_name=?,emergency_contact_phone=?,emergency_contact_relation=?,contractor_name=?,national_id=?,blood_group=?,notes=? WHERE id=?`)
    .run(name, age, gender, position, category, salary, salary_type, date_of_joining, date_of_leaving || null, status || "active", phone, address, emergency_contact_name, emergency_contact_phone, emergency_contact_relation, contractor_name, national_id, blood_group, notes, req.params.id);
  res.json({ ok: true });
});

app.delete("/employees/:id", (req, res) => {
  db.prepare("DELETE FROM attendance WHERE employee_id=?").run(req.params.id);
  db.prepare("DELETE FROM employees WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

app.get("/projects/:id/employees/stats", (req, res) => {
  const emps = db.prepare("SELECT * FROM employees WHERE project_id=?").all(req.params.id);
  if (!emps.length) return res.json({ total: 0, active: 0, monthly_cost: 0, by_category: {} });
  const active = emps.filter(e => e.status === "active");
  const monthly_cost = active.reduce((sum, e) => {
    const s = Number(e.salary);
    return sum + (e.salary_type === "daily" ? s * 26 : e.salary_type === "weekly" ? s * 4 : s);
  }, 0);
  const by_category = {};
  emps.forEach(e => { by_category[e.category] = (by_category[e.category] || 0) + 1; });
  res.json({ total: emps.length, active: active.length, monthly_cost, by_category });
});

/* ─── ATTENDANCE ─── */
app.get("/projects/:id/attendance", (req, res) => {
  const { date, month } = req.query;
  let sql = `SELECT a.*, e.name, e.position, e.employee_code, e.category FROM attendance a JOIN employees e ON a.employee_id=e.id WHERE a.project_id=?`;
  const params = [req.params.id];
  if (date) { sql += " AND a.date=?"; params.push(date); }
  else if (month) { sql += " AND a.date LIKE ?"; params.push(month + "-%"); }
  sql += " ORDER BY a.date DESC, e.name";
  res.json(db.prepare(sql).all(...params));
});

app.get("/employees/:id/attendance", (req, res) => {
  const { month } = req.query;
  let sql = "SELECT * FROM attendance WHERE employee_id=?";
  const params = [req.params.id];
  if (month) { sql += " AND date LIKE ?"; params.push(month + "-%"); }
  sql += " ORDER BY date DESC";
  res.json(db.prepare(sql).all(...params));
});

app.post("/attendance", (req, res) => {
  const { employee_id, project_id, date, status, hours_worked, notes } = req.body;
  db.prepare(`INSERT INTO attendance(employee_id,project_id,date,status,hours_worked,notes) VALUES(?,?,?,?,?,?) ON CONFLICT(employee_id,date) DO UPDATE SET status=excluded.status,hours_worked=excluded.hours_worked,notes=excluded.notes`)
    .run(employee_id, project_id, date, status || "present", hours_worked || 8, notes || "");
  res.json({ ok: true });
});

app.post("/projects/:id/attendance/bulk", (req, res) => {
  const { date, records } = req.body;
  if (!records || !records.length) return res.json({ ok: false, message: "No records" });
  const stmt = db.prepare(`INSERT INTO attendance(employee_id,project_id,date,status,hours_worked,notes) VALUES(?,?,?,?,?,?) ON CONFLICT(employee_id,date) DO UPDATE SET status=excluded.status,hours_worked=excluded.hours_worked,notes=excluded.notes`);
  const bulk = db.transaction((recs) => { recs.forEach(r => stmt.run(r.employee_id, req.params.id, date, r.status || "present", r.hours_worked || 8, r.notes || "")); });
  bulk(records);
  res.json({ ok: true });
});

app.get("/projects/:id/attendance/summary", (req, res) => {
  const { month } = req.query;
  if (!month) return res.json({ ok: false, message: "month required (YYYY-MM)" });
  const rows = db.prepare(`
    SELECT e.id, e.name, e.employee_code, e.position, e.category, e.salary, e.salary_type,
      COUNT(CASE WHEN a.status='present' THEN 1 END) as present_days,
      COUNT(CASE WHEN a.status='absent' THEN 1 END) as absent_days,
      COUNT(CASE WHEN a.status='half-day' THEN 1 END) as half_days,
      COUNT(CASE WHEN a.status='leave' THEN 1 END) as leave_days,
      COALESCE(SUM(a.hours_worked),0) as total_hours
    FROM employees e
    LEFT JOIN attendance a ON a.employee_id=e.id AND a.date LIKE ?
    WHERE e.project_id=? AND e.status='active'
    GROUP BY e.id ORDER BY e.category, e.name
  `).all(month + "-%", req.params.id);
  const result = rows.map(r => {
    const workDays = r.present_days + r.half_days * 0.5;
    const payable = r.salary_type === "daily" ? r.salary * workDays : r.salary_type === "weekly" ? (r.salary / 5) * workDays : r.salary;
    return { ...r, work_days: workDays, payable_salary: Math.round(payable) };
  });
  res.json(result);
});

/* ─── EXPORT ─── */
if (require.main === module) {
  app.listen(5001, () => console.log("Backend running on http://localhost:5001"));
}

module.exports = (req, res) => {
  req.url = req.url.replace(/^\/api/, "") || "/";
  return app(req, res);
};
