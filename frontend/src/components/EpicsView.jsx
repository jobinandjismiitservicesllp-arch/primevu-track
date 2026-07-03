import { fmtDur, taskTotalSec } from "../ui.jsx";

export default function EpicsView({ epics, tasks, now, onDeleteEpic }) {
  if (epics.length === 0)
    return (
      <div className="epics-grid">
        <div className="empty-note">No epics yet. Use + Epic to create one.</div>
      </div>
    );
  return (
    <div className="epics-grid">
      {epics.map((e) => {
        const eTasks = tasks.filter((t) => t.epic_id === e.id);
        const done = eTasks.filter((t) => t.status === "Done").length;
        const totalSec = eTasks.reduce((a, t) => a + taskTotalSec(t, now), 0);
        const pct = eTasks.length ? Math.round((done / eTasks.length) * 100) : 0;
        return (
          <div key={e.id} className="epic-card" style={{ borderTopColor: e.color }}>
            <div className="epic-head">
              <span className="epic-key" style={{ color: e.color }}>{e.key}</span>
              <button className="btn danger-ghost xs" onClick={() => onDeleteEpic(e)}>Delete</button>
            </div>
            <div className="epic-name">{e.name}</div>
            {e.description && <div className="epic-desc">{e.description}</div>}
            <div className="progress-track">
              <div className="progress-fill" style={{ width: pct + "%", background: e.color }} />
            </div>
            <div className="epic-stats">
              <span>{done}/{eTasks.length} done ({pct}%)</span>
              <span>⏱ {fmtDur(totalSec)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
