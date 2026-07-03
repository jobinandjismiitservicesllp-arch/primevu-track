import { useState, useEffect, useCallback } from "react";
import { api } from "./api.js";
import Board from "./components/Board.jsx";
import TaskDetail from "./components/TaskDetail.jsx";
import EpicsView from "./components/EpicsView.jsx";
import PeopleView from "./components/PeopleView.jsx";
import Timesheet from "./components/Timesheet.jsx";
import { TaskForm, EpicForm } from "./components/Forms.jsx";

const TABS = [
  { id: "board", label: "BOARD" },
  { id: "epics", label: "EPICS" },
  { id: "people", label: "PEOPLE" },
  { id: "time", label: "TIMESHEET" },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [epics, setEpics] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("board");
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showCreateEpic, setShowCreateEpic] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [actingAs, setActingAs] = useState("");
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const iv = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(iv);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [t, e, p] = await Promise.all([api.listTasks(), api.listEpics(), api.listEmployees()]);
      setTasks(t);
      setEpics(e);
      setEmployees(p);
      setError("");
    } catch (err) {
      setError("Backend unreachable: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const iv = setInterval(refresh, 15000); // light polling keeps the team in sync
    return () => clearInterval(iv);
  }, [refresh]);

  useEffect(() => {
    if (!actingAs && employees.length > 0) setActingAs(employees[0].name);
  }, [employees, actingAs]);

  const run = async (fn) => {
    try {
      await fn();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const replaceTask = (updated) =>
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));

  // --- handlers ---
  const createTask = (payload) =>
    run(async () => {
      const t = await api.createTask(payload);
      setTasks((prev) => [t, ...prev]);
      setShowCreateTask(false);
    });
  const updateTask = (id, payload) =>
    run(async () => replaceTask(await api.updateTask(id, payload)));
  const deleteTask = (id) =>
    run(async () => {
      await api.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setSelectedId(null);
    });
  const moveTask = (id, status) => {
    const t = tasks.find((x) => x.id === id);
    if (t && t.status !== status) updateTask(id, { status });
  };
  const createEpic = (payload) =>
    run(async () => {
      const e = await api.createEpic(payload);
      setEpics((prev) => [...prev, e]);
      setShowCreateEpic(false);
    });
  const deleteEpic = (e) => {
    if (!confirm(`Delete epic ${e.key}? Tasks are kept, only unlinked.`)) return;
    run(async () => {
      await api.deleteEpic(e.id);
      setEpics((prev) => prev.filter((x) => x.id !== e.id));
      setTasks((prev) => prev.map((t) => (t.epic_id === e.id ? { ...t, epic_id: null } : t)));
    });
  };
  const addEmployee = (payload) =>
    run(async () => {
      const p = await api.createEmployee(payload);
      setEmployees((prev) => [...prev, p].sort((a, b) => a.name.localeCompare(b.name)));
    });
  const removeEmployee = (p) => {
    if (!confirm(`Remove ${p.name}?`)) return;
    run(async () => {
      await api.deleteEmployee(p.id);
      setEmployees((prev) => prev.filter((x) => x.id !== p.id));
    });
  };
  const addComment = (id, payload) =>
    run(async () => replaceTask(await api.addComment(id, payload)));
  const addWorklog = (id, payload) =>
    run(async () => replaceTask(await api.addWorklog(id, payload)));
  const startTimer = (id) =>
    run(async () => replaceTask(await api.startTimer(id, actingAs || "Unknown")));
  const stopTimer = (id) =>
    run(async () => replaceTask(await api.stopTimer(id)));

  const selected = tasks.find((t) => t.id === selectedId);

  return (
    <div>
      <div className="header">
        <div className="header-row">
          <div className="logo">
            PRIMEVU<span>/TRACK</span>
          </div>
          <span className="header-meta">
            {tasks.length} tasks · {epics.length} epics
          </span>
          <div className="spacer" />
          {error && <span className="status-msg err">{error}</span>}
          <span className="acting-label">WORKING AS</span>
          <select className="acting-select" value={actingAs} onChange={(e) => setActingAs(e.target.value)}>
            {employees.length === 0 && <option value="">Add employees first</option>}
            {employees.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>
          <button className="btn ghost dark sm" onClick={refresh}>Refresh</button>
          <button className="btn ghost dark sm" onClick={() => setShowCreateEpic(true)}>+ Epic</button>
          <button className="btn sm" onClick={() => setShowCreateTask(true)}>+ Task</button>
        </div>
        <div className="tabs">
          {TABS.map((t) => (
            <button key={t.id} className={"tab" + (tab === t.id ? " active" : "")} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading…</div>
      ) : tab === "board" ? (
        <Board tasks={tasks} epics={epics} employees={employees} now={now} onOpenTask={setSelectedId} onMoveTask={moveTask} />
      ) : tab === "epics" ? (
        <EpicsView epics={epics} tasks={tasks} now={now} onDeleteEpic={deleteEpic} />
      ) : tab === "people" ? (
        <PeopleView employees={employees} tasks={tasks} onAdd={addEmployee} onRemove={removeEmployee} />
      ) : (
        <Timesheet
          employees={employees}
          tasks={tasks}
          now={now}
          onOpenTask={(id) => {
            setTab("board");
            setSelectedId(id);
          }}
        />
      )}

      {showCreateTask && (
        <div className="overlay" onClick={() => setShowCreateTask(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>NEW TASK</h3>
            <TaskForm epics={epics} people={employees} onSave={createTask} onCancel={() => setShowCreateTask(false)} />
          </div>
        </div>
      )}

      {showCreateEpic && (
        <div className="overlay" onClick={() => setShowCreateEpic(false)}>
          <div className="modal" style={{ width: "min(460px, 100%)" }} onClick={(e) => e.stopPropagation()}>
            <h3>NEW EPIC</h3>
            <EpicForm onSave={createEpic} onCancel={() => setShowCreateEpic(false)} />
          </div>
        </div>
      )}

      {selected && (
        <TaskDetail
          task={selected}
          epics={epics}
          people={employees}
          actingAs={actingAs || "Unknown"}
          now={now}
          onClose={() => setSelectedId(null)}
          onUpdate={updateTask}
          onDelete={deleteTask}
          onComment={addComment}
          onWorklog={addWorklog}
          onStartTimer={startTimer}
          onStopTimer={stopTimer}
        />
      )}
    </div>
  );
}
