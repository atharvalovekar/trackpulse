# TrackPulse

Project tracking portal that keeps timelines, budgets, milestones, team rosters
and attendance in one place, and flags projects that are slipping before the
deadline does.

## What it does

- **Projects and milestones:** create projects, track progress, budget use and milestone completion.
- **Delay factors:** log what is holding a project back (category, days of impact, severity).
- **Delay analysis:** one click asks Claude for a health rating, a 0–100 risk score, the main causes and recovery actions.
  With no API key set, a rule-based analysis gives the same fields from progress, days overdue and logged delays.
- **Alerts:** in-app notifications when a project drops to critical risk or a severe delay is logged.
- **Team and attendance:** employee roster per project, daily and bulk attendance, and payable salary from days worked.
- **Reports:** risk, recommendations and report pages built from the same data.

## Stack

React 18 + Vite · Node.js + Express · SQLite (better-sqlite3) · Anthropic SDK · deploys to Vercel (static frontend + serverless API)

## Run it locally

```bash
npm install                      # API dependencies
node api/index.js                # API on http://localhost:5001

cd frontend
npm install
npm start                        # app on http://localhost:5173
```

Optional: `export ANTHROPIC_API_KEY=...` before starting the API to use Claude for delay analysis.
Without it the rule-based analysis is used.

On first run the API copies `data/seed.sqlite` to a working database.
Demo login: `demo@mail.com` / `1234`.

## Layout

```
api/index.js        Express API (33 routes) and SQLite schema: users, projects, milestones,
                    delay factors, updates, notifications, employees, attendance
frontend/src/       React app: Home, Create project, Project detail, Risk, Recommendations,
                    Reports, Notifications, Settings
data/seed.sqlite    Starter database
vercel.json         Builds the frontend and routes /api to the serverless function
```

## Limits

- Passwords in this demo are stored as plain text. Hash them (bcrypt) before any real use.
- The rule-based fallback is a simple heuristic, not a trained model.
