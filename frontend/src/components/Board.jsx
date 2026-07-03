import { useState } from "react";
import { STATUSES, PRIO_COLOR, Chip, Avatar, fmtDur, taskTotalSec } from "../ui.jsx";

function Card({ t, epic, now, onOpen, onDragStart }) {
  const total = taskTotalSec(t, now);
  const running = !!t.timer_started_at;
  return (
    <div
      className="card"
      draggable
      onDragStart={onDragStart}
      onClick={onOpen}
      style={{ borderLeftColor: epic ? epic.color : "#ced4da" }}
    >
      <div className="card-top">
        <span className="card-key">{t.key}</span>
        <Chip color={PRIO_COLOR[t.priority]}>{t.priority}</Chip>
      </div>
      <div className="card-title">{t.title}</div>
      {epic && (
        <div style={{ marginBottom: 6 }}>
          <Chip color={epic.color}>{epic.name}</Chip>
        </div>
      )}
      <div className="card-bottom">
        <span className={"card-time" + (running ? " running" : "")}>
          {running ? "● " : "⏱ "}
          {fmtDur(total)}
        </span>
        <Avatar name={t.assignee} size={20} />
      </div>
    </div>
  );
}

export default function Board({ tasks, epics, employees, now, onOpenTask, onMoveTask }) {
  const [dragId, setDragId] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [q, setQ] = useState("");
  const [fEpic, setFEpic] = useState("All");
  const [fAssignee, setFAssignee] = useState("All");

  const filtered = tasks.filter((t) => {
    if (fEpic !== "All" && String(t.epic_id) !== fEpic) return false;
    if (fAssignee !== "All" && t.assignee !== fAssignee) return false;
    if (q && !(t.title + " " + t.key + " " + (t.description || "")).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const epicOf = (t) => epics.find((e) => e.id === t.epic_id);
  const hasFilters = fEpic !== "All" || fAssignee !== "All" || q;

  return (
    <>
      <div className="filter-bar">
        <input className="input" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" value={fEpic} onChange={(e) => setFEpic(e.target.value)}>
          <option value="All">All epics</option>
          {epics.map((e) => (
            <option key={e.id} value={String(e.id)}>
              {e.key} · {e.name}
            </option>
          ))}
        </select>
        <select className="select" value={fAssignee} onChange={(e) => setFAssignee(e.target.value)}>
          <option value="All">All people</option>
          <option>Unassigned</option>
          {employees.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            className="btn ghost xs"
            onClick={() => {
              setQ("");
              setFEpic("All");
              setFAssignee("All");
            }}
          >
            Clear
          </button>
        )}
      </div>

      <div className="board">
        {STATUSES.map((status) => {
          const col = filtered.filter((t) => t.status === status);
          return (
            <div
              key={status}
              className={"column" + (dragOver === status ? " drag-over" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(status);
              }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => {
                if (dragId) onMoveTask(dragId, status);
                setDragId(null);
                setDragOver(null);
              }}
            >
              <div className="column-head">
                <span className="column-title">{status}</span>
                <span className="column-count">{col.length}</span>
              </div>
              <div className="column-body">
                {col.map((t) => (
                  <Card
                    key={t.id}
                    t={t}
                    epic={epicOf(t)}
                    now={now}
                    onOpen={() => onOpenTask(t.id)}
                    onDragStart={() => setDragId(t.id)}
                  />
                ))}
                {col.length === 0 && <div className="drop-hint">Drop tasks here</div>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
