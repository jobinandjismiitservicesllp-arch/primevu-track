const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = `${res.status}`;
    try {
      const body = await res.json();
      msg = body.detail || msg;
    } catch {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // employees
  listEmployees: () => request("/employees"),
  createEmployee: (data) => request("/employees", { method: "POST", body: JSON.stringify(data) }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: "DELETE" }),
  // epics
  listEpics: () => request("/epics"),
  createEpic: (data) => request("/epics", { method: "POST", body: JSON.stringify(data) }),
  deleteEpic: (id) => request(`/epics/${id}`, { method: "DELETE" }),
  // tasks
  listTasks: () => request("/tasks"),
  createTask: (data) => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  updateTask: (id, data) => request(`/tasks/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
  addComment: (id, data) => request(`/tasks/${id}/comments`, { method: "POST", body: JSON.stringify(data) }),
  addWorklog: (id, data) => request(`/tasks/${id}/worklogs`, { method: "POST", body: JSON.stringify(data) }),
  startTimer: (id, by) => request(`/tasks/${id}/timer/start`, { method: "POST", body: JSON.stringify({ by }) }),
  stopTimer: (id) => request(`/tasks/${id}/timer/stop`, { method: "POST" }),
};
