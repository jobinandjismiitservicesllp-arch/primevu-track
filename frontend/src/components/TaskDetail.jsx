import { useState } from "react";
import { PRIO_COLOR, Chip, Avatar, fmtDate, fmtDur, taskTotalSec } from "../ui.jsx";
import { TaskForm } from "./Forms.jsx";

export default function TaskDetail({
  task, epics, people, actingAs, now,
  onClose, onUpdate, onDelete, onComment, onWorklog, onStartTimer, onStopTimer,
}) {
  const [editing, setEditing] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [manualMin, setManualMin] = useState("");

  const epic = epics.find((e) => e.id === task.epic_id);
  const total = taskTotalSec(task, now);
  const running = !!task.timer_started_at;

  const postComment = () => {
    if (!commentText.trim()) return;
    onComment(task.id, { author: actingAs, text: commentText.trim() });
    setCommentText("");
  };
  const logManual = () => {
    const min = parseFloat(manualMin);
    if (!min || min <= 0) return;
    onWorklog(task.id, { by: actingAs, minutes: min });
    setManualMin("");
  };

  return (
    <div className="overlay right" onClick={onClose}>
      <div className="drawer" style={{ borderLeftColor: epic ? epic.color : "#5f6b7a" }} onClick={(e) => e.stopPropagation()}>
        <div className="detail-head">
          <span className="detail-key">{task.key}</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="btn ghost xs" onClick={() => setEditing(!editing)}>{editing ? "View" : "Edit"}</button>
            <button
              className="btn danger-ghost xs"
              onClick={() => {
                if (confirm(`Delete ${task.key}?`)) onDelete(task.id);
              }}
            >
              Delete
            </button>
            <button className="btn ghost xs" onClick={onClose}>✕</button>
          </div>
        </div>

        {editing ? (
          <TaskForm
            initial={task}
            epics={epics}
            people={people}
            onCancel={() => setEditing(false)}
            onSave={(payload) => {
              onUpdate(task.id, payload);
              setEditing(false);
            }}
          />
        ) : (
          <>
            <h2 className="detail-title">{task.title}</h2>
            <div className="chip-row">
              {epic && <Chip color={epic.color}>{epic.key} · {epic.name}</Chip>}
              <Chip color={PRIO_COLOR[task.priority]} filled>{task.priority}</Chip>
              <Chip color="#1c3faa">{task.status}</Chip>
            </div>

            <div className="meta-grid">
              <div>
                <span className="field-label">Assignee</span>
                <span className="meta-person"><Avatar name={task.assignee} /> {task.assignee}</span>
              </div>
              <div>
                <span className="field-label">Estimate</span>
                <span className="meta-value">{task.estimate_hrs ? task.estimate_hrs + "h" : "—"}</span>
              </div>
              <div>
                <span className="field-label">Created</span>
                <span className="meta-value">{fmtDate(task.created_at)}</span>
              </div>
              <div>
                <span className="field-label">Updated</span>
                <span className="meta-value">{fmtDate(task.updated_at)}</span>
              </div>
            </div>

            {task.description && (
              <div style={{ marginBottom: 18 }}>
                <span className="field-label">Description</span>
                <p className="description">{task.description}</p>
              </div>
            )}

            <div className="time-box">
              <div className="time-head">
                <span className="field-label" style={{ marginBottom: 0 }}>Time tracked</span>
                <span className={"time-total" + (running ? " running" : "")}>{fmtDur(total)}</span>
              </div>
              {running ? (
                <div className="time-controls">
                  <span className="time-running-note">
                    ● Running · {task.timer_by} · since {fmtDate(task.timer_started_at)}
                  </span>
                  <div className="spacer" />
                  <button className="btn red sm" onClick={() => onStopTimer(task.id)}>Stop</button>
                </div>
              ) : (
                <div className="time-controls">
                  <button className="btn green sm" onClick={() => onStartTimer(task.id)}>
                    ▶ Start timer as {actingAs}
                  </button>
                  <div className="spacer" />
                  <input
                    className="input minutes-input"
                    type="number"
                    min="1"
                    placeholder="min"
                    value={manualMin}
                    onChange={(e) => setManualMin(e.target.value)}
                  />
                  <button className="btn ghost xs" onClick={logManual}>Log time</button>
                </div>
              )}
              {(task.worklogs || []).length > 0 && (
                <div className="time-log-list">
                  {task.worklogs.slice().reverse().map((l) => (
                    <div key={l.id} className="time-log-row">
                      <span>{l.by} · {l.kind === "manual" ? "logged" : "timer"}</span>
                      <span>{fmtDur(l.seconds)} · {fmtDate(l.created_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="comments">
              <span className="field-label">Comments ({(task.comments || []).length})</span>
              <div className="comment-list">
                {(task.comments || []).map((c) => (
                  <div key={c.id} className="comment">
                    <Avatar name={c.author} />
                    <div>
                      <div className="comment-meta">
                        <b>{c.author}</b> <span className="comment-time">{fmtDate(c.created_at)}</span>
                      </div>
                      <div className="comment-text">{c.text}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="comment-input-row">
                <input
                  className="input"
                  placeholder={`Comment as ${actingAs}`}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && postComment()}
                />
                <button className="btn sm" onClick={postComment}>Post</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
