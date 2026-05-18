const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

let Anthropic;
try { Anthropic = require("@anthropic-ai/sdk"); } catch (_) { Anthropic = null; }

const app = express();
app.use(express.json());
app.use(cors());

const DB_PATH = process.env.VERCEL ? "/tmp/db.sqlite" : "./db.sqlite";
const db = new sqlite3.Database(DB_PATH);
const ai = (Anthropic && process.env.ANTHROPIC_API_KEY)
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

/* ─── DB SETUP ─── */
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    name TEXT DEFAULT 'User',
    role TEXT DEFAULT 'pm',
    org_name TEXT DEFAULT '',
    org_type TEXT DEFAULT 'private',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS projects (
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
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    title TEXT,
    planned_date TEXT,
    actual_date TEXT,
    status TEXT DEFAULT 'pending',
    weight INTEGER DEFAULT 10,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS delay_factors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    category TEXT,
    description TEXT,
    impact_days INTEGER DEFAULT 0,
    severity TEXT DEFAULT 'medium',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS project_updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER,
    progress INTEGER,
    note TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    project_id INTEGER,
    title TEXT,
    message TEXT,
    type TEXT DEFAULT 'info',
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS employees (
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
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS attendance (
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
  )`);

  /* migrate existing projects table columns if they don't exist */
  const cols = [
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
  cols.forEach(sql => db.run(sql, () => {}));
});

/* ─── HELPERS ─── */
function pushNotification(userId, projectId, title, message, type) {
  db.run(
    "INSERT INTO notifications(user_id,project_id,title,message,type) VALUES(?,?,?,?,?)",
    [userId, projectId, title, message, type]
  );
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
  db.run(
    "INSERT INTO users(email,password,name,role,org_name,org_type) VALUES(?,?,?,?,?,?)",
    [email, password, name || "User", role || "pm", org_name || "", org_type || "private"],
    function (err) {
      if (err) return res.json({ ok: false, message: "Email already registered" });
      res.json({ ok: true, user: { id: this.lastID, email, name: name || "User", role: role || "pm", org_name: org_name || "", org_type: org_type || "private" } });
    }
  );
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  db.get(
    "SELECT id,email,name,role,org_name,org_type FROM users WHERE email=? AND password=?",
    [email, password],
    (err, user) => {
      if (user) res.json({ ok: true, user });
      else res.json({ ok: false, message: "Invalid credentials" });
    }
  );
});

app.put("/users/:id", (req, res) => {
  const { name, role, org_name, org_type } = req.body;
  db.run(
    "UPDATE users SET name=?,role=?,org_name=?,org_type=? WHERE id=?",
    [name, role, org_name, org_type, req.params.id],
    (err) => {
      if (err) return res.json({ ok: false });
      db.get("SELECT id,email,name,role,org_name,org_type FROM users WHERE id=?", [req.params.id], (_, u) => res.json({ ok: true, user: u }));
    }
  );
});

/* ─── PROJECTS ─── */
app.get("/projects/:user_id", (req, res) => {
  db.all("SELECT * FROM projects WHERE user_id=? ORDER BY updated_at DESC", [req.params.user_id], (err, rows) => res.json(rows || []));
});

app.get("/project/:id", (req, res) => {
  db.get("SELECT * FROM projects WHERE id=?", [req.params.id], (err, row) => {
    if (!row) return res.json({ ok: false, message: "Not found" });
    res.json(row);
  });
});

app.post("/projects", (req, res) => {
  const { user_id, name, description, category, start_date, end_date, budget, workforce_required, customer } = req.body;
  db.run(
    `INSERT INTO projects(user_id,name,description,category,start_date,end_date,budget,workforce_required,customer,progress,status)
     VALUES(?,?,?,?,?,?,?,?,?,0,'active')`,
    [user_id, name, description || "", category || "software", start_date || null, end_date || null, budget || 0, workforce_required || 0, customer || ""],
    function (err) {
      if (err) return res.json({ ok: false, message: err.message });
      const projId = this.lastID;
      db.get("SELECT user_id FROM projects WHERE id=?", [projId], (_, p) => {
        if (p) pushNotification(p.user_id, projId, "Project Created", `${name} has been created successfully.`, "success");
      });
      res.json({ ok: true, id: projId });
    }
  );
});

/* legacy /add route */
app.post("/add", (req, res) => {
  const { name, progress, status, user_id, description, category, start_date, end_date, budget, workforce_required, customer } = req.body;
  db.run(
    `INSERT INTO projects(user_id,name,description,category,start_date,end_date,budget,workforce_required,customer,progress,status)
     VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
    [user_id, name, description || "", category || "software", start_date || null, end_date || null, budget || 0, workforce_required || 0, customer || "", progress || 0, status || "active"],
    function (err) {
      if (err) return res.json({ ok: false, message: err.message });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

app.put("/projects/:id", (req, res) => {
  const { name, description, category, start_date, end_date, budget, budget_used, workforce_required, workforce_current, progress, status, customer } = req.body;
  db.get("SELECT user_id, progress AS old_progress FROM projects WHERE id=?", [req.params.id], (err, old) => {
    if (!old) return res.json({ ok: false, message: "Not found" });
    db.run(
      `UPDATE projects SET name=?,description=?,category=?,start_date=?,end_date=?,budget=?,budget_used=?,
       workforce_required=?,workforce_current=?,progress=?,status=?,customer=?,updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [name, description, category, start_date, end_date, budget, budget_used, workforce_required, workforce_current, progress, status, customer, req.params.id],
      (err2) => {
        if (err2) return res.json({ ok: false, message: err2.message });
        const newProg = Number(progress);
        if (newProg < 30 && Number(old.old_progress) >= 30) {
          pushNotification(old.user_id, req.params.id, "Critical Risk Alert", `${name} has dropped to critical risk level (${newProg}%).`, "critical");
        }
        if (newProg > Number(old.old_progress) + 20) {
          pushNotification(old.user_id, req.params.id, "Progress Update", `${name} progress jumped to ${newProg}%.`, "success");
        }
        res.json({ ok: true });
      }
    );
  });
});

app.delete("/projects/:id", (req, res) => {
  db.run("DELETE FROM projects WHERE id=?", [req.params.id], () => res.json({ ok: true }));
});

/* ─── MILESTONES ─── */
app.get("/projects/:id/milestones", (req, res) => {
  db.all("SELECT * FROM milestones WHERE project_id=? ORDER BY planned_date ASC", [req.params.id], (err, rows) => res.json(rows || []));
});

app.post("/projects/:id/milestones", (req, res) => {
  const { title, planned_date, weight } = req.body;
  db.run(
    "INSERT INTO milestones(project_id,title,planned_date,weight) VALUES(?,?,?,?)",
    [req.params.id, title, planned_date, weight || 10],
    function (err) {
      if (err) return res.json({ ok: false });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

app.put("/milestones/:id", (req, res) => {
  const { title, planned_date, actual_date, status, weight } = req.body;
  db.run(
    "UPDATE milestones SET title=?,planned_date=?,actual_date=?,status=?,weight=? WHERE id=?",
    [title, planned_date, actual_date || null, status, weight, req.params.id],
    (err) => res.json({ ok: !err })
  );
});

app.delete("/milestones/:id", (req, res) => {
  db.run("DELETE FROM milestones WHERE id=?", [req.params.id], () => res.json({ ok: true }));
});

/* ─── DELAY FACTORS ─── */
app.get("/projects/:id/delays", (req, res) => {
  db.all("SELECT * FROM delay_factors WHERE project_id=? ORDER BY created_at DESC", [req.params.id], (err, rows) => res.json(rows || []));
});

app.post("/projects/:id/delays", (req, res) => {
  const { category, description, impact_days, severity } = req.body;
  db.get("SELECT user_id, name FROM projects WHERE id=?", [req.params.id], (err, p) => {
    db.run(
      "INSERT INTO delay_factors(project_id,category,description,impact_days,severity) VALUES(?,?,?,?,?)",
      [req.params.id, category, description, impact_days || 0, severity || "medium"],
      function (err2) {
        if (err2) return res.json({ ok: false });
        if (p) pushNotification(p.user_id, req.params.id, "Delay Factor Logged", `New ${severity || "medium"} delay logged for ${p.name}: ${category}.`, severity === "critical" ? "critical" : "warning");
        res.json({ ok: true, id: this.lastID });
      }
    );
  });
});

app.delete("/delays/:id", (req, res) => {
  db.run("DELETE FROM delay_factors WHERE id=?", [req.params.id], () => res.json({ ok: true }));
});

/* ─── PROJECT UPDATES ─── */
app.get("/projects/:id/updates", (req, res) => {
  db.all("SELECT * FROM project_updates WHERE project_id=? ORDER BY created_at DESC LIMIT 20", [req.params.id], (err, rows) => res.json(rows || []));
});

app.post("/projects/:id/updates", (req, res) => {
  const { progress, note } = req.body;
  db.run(
    "INSERT INTO project_updates(project_id,progress,note) VALUES(?,?,?)",
    [req.params.id, progress, note || ""],
    function (err) {
      if (err) return res.json({ ok: false });
      db.run("UPDATE projects SET progress=?,updated_at=CURRENT_TIMESTAMP WHERE id=?", [progress, req.params.id]);
      res.json({ ok: true, id: this.lastID });
    }
  );
});

/* ─── NOTIFICATIONS ─── */
app.get("/notifications/:user_id", (req, res) => {
  db.all(
    "SELECT * FROM notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 50",
    [req.params.user_id],
    (err, rows) => res.json(rows || [])
  );
});

app.put("/notifications/:id/read", (req, res) => {
  db.run("UPDATE notifications SET is_read=1 WHERE id=?", [req.params.id], () => res.json({ ok: true }));
});

app.put("/notifications/user/:user_id/read-all", (req, res) => {
  db.run("UPDATE notifications SET is_read=1 WHERE user_id=?", [req.params.user_id], () => res.json({ ok: true }));
});

/* ─── AI ANALYSIS ─── */
app.post("/ai/analyze/:project_id", async (req, res) => {
  const pid = req.params.project_id;

  const [project, delays, milestones, updates] = await Promise.all([
    new Promise(r => db.get("SELECT * FROM projects WHERE id=?", [pid], (_, row) => r(row))),
    new Promise(r => db.all("SELECT * FROM delay_factors WHERE project_id=?", [pid], (_, rows) => r(rows || []))),
    new Promise(r => db.all("SELECT * FROM milestones WHERE project_id=?", [pid], (_, rows) => r(rows || []))),
    new Promise(r => db.all("SELECT * FROM project_updates WHERE project_id=? ORDER BY created_at DESC LIMIT 10", [pid], (_, rows) => r(rows || []))),
  ]);

  if (!project) return res.json({ ok: false, message: "Project not found" });

  const delayDays = computeDelayDays(project);
  const budgetUtil = project.budget > 0 ? ((project.budget_used / project.budget) * 100).toFixed(1) : "N/A";
  const completedMilestones = milestones.filter(m => m.status === "completed").length;
  const totalMilestones = milestones.length;

  if (!ai) {
    const ruleBasedAnalysis = generateRuleBasedAnalysis(project, delays, delayDays, budgetUtil, completedMilestones, totalMilestones);
    return res.json({ ok: true, analysis: ruleBasedAnalysis, source: "rules" });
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
    const msg = await ai.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });
    const text = msg.content[0].text.trim();
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}") + 1;
    const analysis = JSON.parse(text.slice(jsonStart, jsonEnd));
    res.json({ ok: true, analysis, source: "ai" });
  } catch (err) {
    const ruleBasedAnalysis = generateRuleBasedAnalysis(project, delays, delayDays, budgetUtil, completedMilestones, totalMilestones);
    res.json({ ok: true, analysis: ruleBasedAnalysis, source: "rules" });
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
  db.all(
    "SELECT * FROM employees WHERE project_id=? ORDER BY category, name",
    [req.params.id],
    (err, rows) => res.json(rows || [])
  );
});

app.get("/employees/:id", (req, res) => {
  db.get("SELECT * FROM employees WHERE id=?", [req.params.id], (err, row) => {
    if (!row) return res.json({ ok: false, message: "Not found" });
    res.json(row);
  });
});

app.post("/projects/:id/employees", (req, res) => {
  const {
    employee_code, name, age, gender, position, category,
    salary, salary_type, date_of_joining, phone, address,
    emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
    contractor_name, national_id, blood_group, notes
  } = req.body;
  db.run(
    `INSERT INTO employees(
      project_id, employee_code, name, age, gender, position, category,
      salary, salary_type, date_of_joining, phone, address,
      emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
      contractor_name, national_id, blood_group, notes
    ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [req.params.id, employee_code, name, age, gender || "male", position, category || "unskilled",
     salary || 0, salary_type || "daily", date_of_joining, phone || "", address || "",
     emergency_contact_name || "", emergency_contact_phone || "", emergency_contact_relation || "",
     contractor_name || "", national_id || "", blood_group || "", notes || ""],
    function (err) {
      if (err) return res.json({ ok: false, message: err.message });
      res.json({ ok: true, id: this.lastID });
    }
  );
});

app.put("/employees/:id", (req, res) => {
  const {
    name, age, gender, position, category, salary, salary_type,
    date_of_joining, date_of_leaving, status, phone, address,
    emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
    contractor_name, national_id, blood_group, notes
  } = req.body;
  db.run(
    `UPDATE employees SET name=?,age=?,gender=?,position=?,category=?,salary=?,salary_type=?,
     date_of_joining=?,date_of_leaving=?,status=?,phone=?,address=?,
     emergency_contact_name=?,emergency_contact_phone=?,emergency_contact_relation=?,
     contractor_name=?,national_id=?,blood_group=?,notes=? WHERE id=?`,
    [name, age, gender, position, category, salary, salary_type,
     date_of_joining, date_of_leaving || null, status || "active", phone, address,
     emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
     contractor_name, national_id, blood_group, notes, req.params.id],
    (err) => res.json({ ok: !err, message: err?.message })
  );
});

app.delete("/employees/:id", (req, res) => {
  db.run("DELETE FROM attendance WHERE employee_id=?", [req.params.id]);
  db.run("DELETE FROM employees WHERE id=?", [req.params.id], () => res.json({ ok: true }));
});

/* employee summary stats for a project */
app.get("/projects/:id/employees/stats", (req, res) => {
  db.all("SELECT * FROM employees WHERE project_id=?", [req.params.id], (err, emps) => {
    if (!emps || emps.length === 0) return res.json({ total: 0, active: 0, monthly_cost: 0, by_category: {} });
    const active = emps.filter(e => e.status === "active");
    const monthlyBill = active.reduce((sum, e) => {
      const s = Number(e.salary);
      return sum + (e.salary_type === "daily" ? s * 26 : e.salary_type === "weekly" ? s * 4 : s);
    }, 0);
    const byCategory = {};
    emps.forEach(e => { byCategory[e.category] = (byCategory[e.category] || 0) + 1; });
    res.json({ total: emps.length, active: active.length, monthly_cost: monthlyBill, by_category: byCategory });
  });
});

/* ─── ATTENDANCE ─── */
app.get("/projects/:id/attendance", (req, res) => {
  const { date, month } = req.query;
  let sql = `SELECT a.*, e.name, e.position, e.employee_code, e.category
             FROM attendance a JOIN employees e ON a.employee_id=e.id
             WHERE a.project_id=?`;
  const params = [req.params.id];
  if (date) { sql += " AND a.date=?"; params.push(date); }
  else if (month) { sql += " AND a.date LIKE ?"; params.push(month + "-%"); }
  sql += " ORDER BY a.date DESC, e.name";
  db.all(sql, params, (err, rows) => res.json(rows || []));
});

app.get("/employees/:id/attendance", (req, res) => {
  const { month } = req.query;
  let sql = "SELECT * FROM attendance WHERE employee_id=?";
  const params = [req.params.id];
  if (month) { sql += " AND date LIKE ?"; params.push(month + "-%"); }
  sql += " ORDER BY date DESC";
  db.all(sql, params, (err, rows) => res.json(rows || []));
});

/* mark / update attendance for one employee on one date */
app.post("/attendance", (req, res) => {
  const { employee_id, project_id, date, status, hours_worked, notes } = req.body;
  db.run(
    `INSERT INTO attendance(employee_id, project_id, date, status, hours_worked, notes)
     VALUES(?,?,?,?,?,?)
     ON CONFLICT(employee_id, date) DO UPDATE SET status=excluded.status,
     hours_worked=excluded.hours_worked, notes=excluded.notes`,
    [employee_id, project_id, date, status || "present", hours_worked || 8, notes || ""],
    function (err) {
      if (err) return res.json({ ok: false, message: err.message });
      res.json({ ok: true });
    }
  );
});

/* bulk mark attendance for all employees on a date */
app.post("/projects/:id/attendance/bulk", (req, res) => {
  const { date, records } = req.body; /* records: [{employee_id, status, hours_worked, notes}] */
  if (!records || !records.length) return res.json({ ok: false, message: "No records" });
  const stmt = db.prepare(
    `INSERT INTO attendance(employee_id, project_id, date, status, hours_worked, notes)
     VALUES(?,?,?,?,?,?)
     ON CONFLICT(employee_id, date) DO UPDATE SET status=excluded.status,
     hours_worked=excluded.hours_worked, notes=excluded.notes`
  );
  records.forEach(r => stmt.run(r.employee_id, req.params.id, date, r.status || "present", r.hours_worked || 8, r.notes || ""));
  stmt.finalize(() => res.json({ ok: true }));
});

/* attendance summary per employee for a month */
app.get("/projects/:id/attendance/summary", (req, res) => {
  const { month } = req.query;
  if (!month) return res.json({ ok: false, message: "month required (YYYY-MM)" });
  db.all(
    `SELECT e.id, e.name, e.employee_code, e.position, e.category, e.salary, e.salary_type,
       COUNT(CASE WHEN a.status='present' THEN 1 END) as present_days,
       COUNT(CASE WHEN a.status='absent' THEN 1 END) as absent_days,
       COUNT(CASE WHEN a.status='half-day' THEN 1 END) as half_days,
       COUNT(CASE WHEN a.status='leave' THEN 1 END) as leave_days,
       COALESCE(SUM(a.hours_worked),0) as total_hours
     FROM employees e
     LEFT JOIN attendance a ON a.employee_id=e.id AND a.date LIKE ?
     WHERE e.project_id=? AND e.status='active'
     GROUP BY e.id ORDER BY e.category, e.name`,
    [month + "-%", req.params.id],
    (err, rows) => {
      if (err) return res.json({ ok: false, message: err.message });
      /* attach payable salary per employee */
      const result = (rows || []).map(r => {
        const workDays = r.present_days + r.half_days * 0.5;
        const payable = r.salary_type === "daily" ? r.salary * workDays
          : r.salary_type === "weekly" ? (r.salary / 5) * workDays
          : r.salary; /* monthly — full salary regardless */
        return { ...r, work_days: workDays, payable_salary: Math.round(payable) };
      });
      res.json(result);
    }
  );
});

/* ─── SERVER ─── */
if (require.main === module) {
  app.listen(5001, () => console.log("Backend running on http://localhost:5001"));
}

module.exports = app;
