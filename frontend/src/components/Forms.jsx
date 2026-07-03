import { useState } from "react";
import { STATUSES, PRIORITIES, EPIC_COLORS } from "../ui.jsx";

export function TaskForm({ initial, epics, people, onSave, onCancel }) {
  const [f, setF] = useState(
    initial
      ? {
          title: initial.title,
          description: initial.description || "",
          epic_id: initial.epic_id || "",
          priority: initial.priority,
          status: initial.status,
          assignee: initial.assignee,
          estimate_hrs: initial.estimate_hrs ?? "",
        }
      : {
          title: "",
          description: "",
          epic_id: "",
          priority: "Medium",
          status: "Backlog",
          assignee: "Unassigned",
          estimate_hrs: "",
        }
  );
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = () => {
    const payload = {
      title: f.title.trim(),
      description: f.description,
      priority: f.priority,
      status: f.status,
      assignee: f.assignee,
      estimate_hrs: f.estimate_hrs === "" ? null : parseFloat(f.estimate_hrs),
    };
    if (f.epic_id) payload.epic_id = Number(f.epic_id);
    else if (initial) payload.clear_epic = true;
    onSave(payload);
  };

  return (
    <div className="form-col">
      <div>
        <label className="field-label">Task title</label>
        <input className="input" value={f.title} onChange={set("title")} placeholder="Short summary" autoFocus />
      </div>
      <div>
        <label className="field-label">Description</label>
        <textarea className="textarea" value={f.description} onChange={set("description")} />
      </div>
      <div className="form-grid">
        <div>
          <label className="field-label">Epic</label>
          <select className="select" value={f.epic_id} onChange={set("epic_id")}>
            <option value="">No epic</option>
            {epics.map((e) => (
              <option key={e.id} value={e.id}>
                {e.key} · {e.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Priority</label>
          <select className="select" value={f.priority} onChange={set("priority")}>
            {PRIORITIES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Status</label>
          <select className="select" value={f.status} onChange={set("status")}>
            {STATUSES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Assignee</label>
          <select className="select" value={f.assignee} onChange={set("assignee")}>
            <option>Unassigned</option>
            {people.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name} · {p.designation}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-label">Estimate (hours)</label>
          <input className="input" type="number" min="0" step="0.5" value={f.estimate_hrs} onChange={set("estimate_hrs")} placeholder="e.g. 4" />
        </div>
      </div>
      <div className="form-actions">
        <button className="btn ghost" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={!f.title.trim()} onClick={submit}>
          {initial ? "Save changes" : "Create task"}
        </button>
      </div>
    </div>
  );
}

export function EpicForm({ onSave, onCancel }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(EPIC_COLORS[0]);
  return (
    <div className="form-col">
      <div>
        <label className="field-label">Epic name</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. KYRO Enclosure v2" autoFocus />
      </div>
      <div>
        <label className="field-label">Description</label>
        <textarea className="textarea" style={{ minHeight: 60 }} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="field-label">Colour</label>
        <div className="color-picker">
          {EPIC_COLORS.map((c) => (
            <span
              key={c}
              className={"color-swatch" + (color === c ? " selected" : "")}
              style={{ background: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>
      <div className="form-actions">
        <button className="btn ghost" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={!name.trim()} onClick={() => onSave({ name: name.trim(), description, color })}>
          Create epic
        </button>
      </div>
    </div>
  );
}
