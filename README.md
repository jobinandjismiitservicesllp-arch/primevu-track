# PrimeVu Track

Internal Jira-style task tracker for PrimeVu. Full-stack package:

- **backend/** — Python, FastAPI + SQLAlchemy + SQLite. REST API for employees, epics, tasks, comments, worklogs, and timers.
- **frontend/** — React (Vite). Kanban board, epics, people, and timesheet views.

## Features

- Employees with name + designation (drive assignee lists and time attribution)
- Epics (EP-1, EP-2...) with colour, progress bar, and total time rollup
- Tasks (PV-1, PV-2...) with priority, status, estimate, epic link
- Kanban board with drag-and-drop across Backlog / To Do / In Progress / Review / Done
- Clock work: start/stop timer per task + manual minute logging, full worklog history
- Timesheet view: per-person time rollup across all tasks
- Comments on every task
- SQLite file database (`backend/primevu.db`), zero external services

## Run it

### 1. Backend (Python 3.10+)

```bash
cd backend
pip install -r requirements.txt
python main.py          # serves http://localhost:8000
```

Optional starter data: `python seed.py`

API docs auto-generated at http://localhost:8000/docs

### 2. Frontend (Node 18+)

```bash
cd frontend
npm install
npm run dev             # serves http://localhost:5173
```

The dev server proxies `/api` to the backend on port 8000, so just open http://localhost:5173.

### Production build

```bash
cd frontend && npm run build
```

Serve `frontend/dist/` with any static server (nginx, Netlify, etc.) and point it at the backend, or run the backend behind the same domain and keep the `/api` prefix.

## First use

1. Open the app → **People** tab → add employees (name + designation).
2. **+ Epic** to create epics.
3. **+ Task** to create tasks, link them to epics, assign people.
4. Open any task → start the timer or log minutes. **Timesheet** shows everyone's hours.

The "Working as" selector in the header sets who timers and comments are attributed to.

## API summary

| Method | Path | Purpose |
|---|---|---|
| GET/POST | /api/employees | list / add employee |
| DELETE | /api/employees/{id} | remove employee |
| GET/POST | /api/epics | list / create epic |
| DELETE | /api/epics/{id} | delete epic (tasks unlinked, not deleted) |
| GET/POST | /api/tasks | list / create task |
| GET/PATCH/DELETE | /api/tasks/{id} | read / update / delete task |
| POST | /api/tasks/{id}/comments | add comment |
| POST | /api/tasks/{id}/worklogs | log minutes manually |
| POST | /api/tasks/{id}/timer/start | start timer (body: {"by": "Name"}) |
| POST | /api/tasks/{id}/timer/stop | stop timer, saves worklog |
