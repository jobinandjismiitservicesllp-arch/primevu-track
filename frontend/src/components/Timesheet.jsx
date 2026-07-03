import { Avatar, fmtDur } from "../ui.jsx";

export default function Timesheet({ employees, tasks, now, onOpenTask }) {
  const anyTime = tasks.some((t) => (t.worklogs || []).length > 0 || t.timer_started_at);
  if (!anyTime)
    return (
      <div className="timesheet-wrap">
        <div className="empty-note">No time logged yet. Open a task and start the timer or log minutes manually.</div>
      </div>
    );

  return (
    <div className="timesheet-wrap">
      {employees.map((p) => {
        const rows = [];
        tasks.forEach((t) => {
          const sec = (t.worklogs || []).filter((l) => l.by === p.name).reduce((a, l) => a + l.seconds, 0);
          const live =
            t.timer_started_at && t.timer_by === p.name
              ? Math.floor((now - new Date(t.timer_started_at).getTime()) / 1000)
              : 0;
          if (sec + live > 0) rows.push({ t, sec: sec + live, live: live > 0 });
        });
        if (!rows.length) return null;
        const total = rows.reduce((a, r) => a + r.sec, 0);
        return (
          <div key={p.id} className="timesheet-card">
            <div className="timesheet-head">
              <Avatar name={p.name} size={26} />
              <div style={{ flex: 1 }}>
                <span className="person-name">{p.name}</span>{" "}
                <span className="person-desig">{p.designation}</span>
              </div>
              <span className="timesheet-total">{fmtDur(total)}</span>
            </div>
            {rows.map((r) => (
              <div key={r.t.id} className="timesheet-row" onClick={() => onOpenTask(r.t.id)}>
                <span>
                  <span className="card-key">{r.t.key}</span> {r.t.title}
                </span>
                <span className={"dur" + (r.live ? " running" : "")}>
                  {r.live ? "● " : ""}
                  {fmtDur(r.sec)}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
