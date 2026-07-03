import { useState } from "react";
import { Avatar, fmtDur } from "../ui.jsx";

export default function PeopleView({ employees, tasks, onAdd, onRemove }) {
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");

  const add = () => {
    if (!name.trim() || !designation.trim()) return;
    onAdd({ name: name.trim(), designation: designation.trim() });
    setName("");
    setDesignation("");
  };

  return (
    <div className="people-wrap">
      <div className="people-add">
        <span className="field-label">Add employee</span>
        <div className="people-add-row">
          <input
            className="input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <input
            className="input"
            placeholder="Designation (e.g. Robotics Engineer)"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="btn" disabled={!name.trim() || !designation.trim()} onClick={add}>
            Add
          </button>
        </div>
      </div>

      <div className="people-list">
        {employees.length === 0 && (
          <div className="empty-note">
            No employees yet. Add names and designations above; they appear in assignee lists and the timer.
          </div>
        )}
        {employees.map((p) => {
          const open = tasks.filter((t) => t.assignee === p.name && t.status !== "Done").length;
          const sec = tasks.reduce(
            (a, t) => a + (t.worklogs || []).filter((l) => l.by === p.name).reduce((x, l) => x + l.seconds, 0),
            0
          );
          return (
            <div key={p.id} className="person-row">
              <Avatar name={p.name} size={30} />
              <div style={{ flex: 1 }}>
                <div className="person-name">{p.name}</div>
                <div className="person-desig">{p.designation}</div>
              </div>
              <span className="person-stats">{open} open · ⏱ {fmtDur(sec)}</span>
              <button className="btn danger-ghost xs" onClick={() => onRemove(p)}>Remove</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
