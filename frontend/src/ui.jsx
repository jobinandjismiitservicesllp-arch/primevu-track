export const STATUSES = ["Backlog", "To Do", "In Progress", "Review", "Done"];
export const PRIORITIES = ["Urgent", "High", "Medium", "Low"];
export const EPIC_COLORS = ["#7048e8", "#0b7285", "#e8590c", "#2b8a3e", "#1864ab", "#a61e4d", "#5f3dc4", "#5f6b7a"];
export const PRIO_COLOR = { Urgent: "#c92a2a", High: "#e8590c", Medium: "#1864ab", Low: "#5f6b7a" };

export const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) +
    " " +
    d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );
};

export const fmtDur = (sec) => {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

export const taskTotalSec = (t, now) => {
  let sum = (t.worklogs || []).reduce((a, l) => a + (l.seconds || 0), 0);
  if (t.timer_started_at) sum += Math.floor((now - new Date(t.timer_started_at).getTime()) / 1000);
  return sum;
};

export function Chip({ children, color, filled }) {
  return (
    <span
      className="chip"
      style={{
        color: filled ? "#fff" : color,
        background: filled ? color : color + "18",
        borderColor: filled ? color : color + "40",
      }}
    >
      {children}
    </span>
  );
}

export function Avatar({ name, size = 22 }) {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  if (!name || name === "Unassigned")
    return (
      <span className="avatar empty" title="Unassigned" style={{ ...style, fontSize: size * 0.5 }}>
        ?
      </span>
    );
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <span className="avatar" title={name} style={{ ...style, background: `hsl(${hue} 45% 38%)` }}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
