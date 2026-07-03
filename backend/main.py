from datetime import datetime, timezone

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload

import models
import schemas
from database import Base, engine, get_db

Base.metadata.create_all(bind=engine)

app = FastAPI(title="PrimeVu Track API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATUSES = ["Backlog", "To Do", "In Progress", "Review", "Done"]
PRIORITIES = ["Urgent", "High", "Medium", "Low"]


def utcnow():
    return datetime.now(timezone.utc)


@app.get("/api/health")
def health():
    return {"ok": True, "app": "PrimeVu Track"}


@app.get("/api/meta")
def meta():
    return {"statuses": STATUSES, "priorities": PRIORITIES}


# ---------- employees ----------
@app.get("/api/employees", response_model=list[schemas.EmployeeOut])
def list_employees(db: Session = Depends(get_db)):
    return db.query(models.Employee).order_by(models.Employee.name).all()


@app.post("/api/employees", response_model=schemas.EmployeeOut, status_code=201)
def create_employee(payload: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    name = payload.name.strip()
    designation = payload.designation.strip()
    if not name or not designation:
        raise HTTPException(400, "Name and designation are required")
    exists = db.query(models.Employee).filter(models.Employee.name.ilike(name)).first()
    if exists:
        raise HTTPException(409, "Employee already exists")
    emp = models.Employee(name=name, designation=designation)
    db.add(emp)
    db.commit()
    db.refresh(emp)
    return emp


@app.delete("/api/employees/{emp_id}", status_code=204)
def delete_employee(emp_id: int, db: Session = Depends(get_db)):
    emp = db.get(models.Employee, emp_id)
    if not emp:
        raise HTTPException(404, "Employee not found")
    db.delete(emp)
    db.commit()


# ---------- epics ----------
@app.get("/api/epics", response_model=list[schemas.EpicOut])
def list_epics(db: Session = Depends(get_db)):
    return db.query(models.Epic).order_by(models.Epic.id).all()


@app.post("/api/epics", response_model=schemas.EpicOut, status_code=201)
def create_epic(payload: schemas.EpicCreate, db: Session = Depends(get_db)):
    if not payload.name.strip():
        raise HTTPException(400, "Epic name is required")
    epic = models.Epic(
        name=payload.name.strip(),
        description=payload.description,
        color=payload.color,
    )
    db.add(epic)
    db.commit()
    db.refresh(epic)
    return epic


@app.delete("/api/epics/{epic_id}", status_code=204)
def delete_epic(epic_id: int, db: Session = Depends(get_db)):
    epic = db.get(models.Epic, epic_id)
    if not epic:
        raise HTTPException(404, "Epic not found")
    # unlink tasks, keep them
    db.query(models.Task).filter(models.Task.epic_id == epic_id).update(
        {models.Task.epic_id: None}
    )
    db.delete(epic)
    db.commit()


# ---------- tasks ----------
def _task_query(db: Session):
    return db.query(models.Task).options(
        joinedload(models.Task.comments), joinedload(models.Task.worklogs)
    )


@app.get("/api/tasks", response_model=list[schemas.TaskOut])
def list_tasks(db: Session = Depends(get_db)):
    return _task_query(db).order_by(models.Task.id.desc()).all()


@app.get("/api/tasks/{task_id}", response_model=schemas.TaskOut)
def get_task(task_id: int, db: Session = Depends(get_db)):
    task = _task_query(db).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(404, "Task not found")
    return task


@app.post("/api/tasks", response_model=schemas.TaskOut, status_code=201)
def create_task(payload: schemas.TaskCreate, db: Session = Depends(get_db)):
    if not payload.title.strip():
        raise HTTPException(400, "Title is required")
    if payload.status not in STATUSES:
        raise HTTPException(400, f"Status must be one of {STATUSES}")
    if payload.epic_id and not db.get(models.Epic, payload.epic_id):
        raise HTTPException(400, "Epic does not exist")
    task = models.Task(
        title=payload.title.strip(),
        description=payload.description,
        epic_id=payload.epic_id,
        priority=payload.priority,
        status=payload.status,
        assignee=payload.assignee,
        estimate_hrs=payload.estimate_hrs,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.patch("/api/tasks/{task_id}", response_model=schemas.TaskOut)
def update_task(task_id: int, payload: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    data = payload.model_dump(exclude_unset=True)
    if data.pop("clear_epic", None):
        task.epic_id = None
    if "status" in data and data["status"] not in STATUSES:
        raise HTTPException(400, f"Status must be one of {STATUSES}")
    if data.get("epic_id") and not db.get(models.Epic, data["epic_id"]):
        raise HTTPException(400, "Epic does not exist")
    for k, v in data.items():
        setattr(task, k, v)
    task.updated_at = utcnow()
    db.commit()
    return get_task(task_id, db)


@app.delete("/api/tasks/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    db.delete(task)
    db.commit()


# ---------- comments ----------
@app.post("/api/tasks/{task_id}/comments", response_model=schemas.TaskOut, status_code=201)
def add_comment(task_id: int, payload: schemas.CommentCreate, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    if not payload.text.strip():
        raise HTTPException(400, "Comment text is required")
    db.add(models.Comment(task_id=task_id, author=payload.author, text=payload.text.strip()))
    task.updated_at = utcnow()
    db.commit()
    return get_task(task_id, db)


# ---------- worklogs / timer ----------
@app.post("/api/tasks/{task_id}/worklogs", response_model=schemas.TaskOut, status_code=201)
def add_worklog(task_id: int, payload: schemas.WorklogCreate, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    if payload.minutes <= 0:
        raise HTTPException(400, "Minutes must be positive")
    db.add(models.Worklog(
        task_id=task_id, by=payload.by,
        seconds=round(payload.minutes * 60), kind="manual",
    ))
    task.updated_at = utcnow()
    db.commit()
    return get_task(task_id, db)


@app.post("/api/tasks/{task_id}/timer/start", response_model=schemas.TaskOut)
def start_timer(task_id: int, payload: schemas.TimerStart, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    if task.timer_started_at:
        raise HTTPException(409, "Timer already running on this task")
    task.timer_by = payload.by
    task.timer_started_at = utcnow()
    task.updated_at = utcnow()
    db.commit()
    return get_task(task_id, db)


@app.post("/api/tasks/{task_id}/timer/stop", response_model=schemas.TaskOut)
def stop_timer(task_id: int, db: Session = Depends(get_db)):
    task = db.get(models.Task, task_id)
    if not task:
        raise HTTPException(404, "Task not found")
    if not task.timer_started_at:
        raise HTTPException(409, "No timer running on this task")
    started = task.timer_started_at
    if started.tzinfo is None:
        started = started.replace(tzinfo=timezone.utc)
    seconds = max(1, int((utcnow() - started).total_seconds()))
    db.add(models.Worklog(task_id=task_id, by=task.timer_by, seconds=seconds, kind="timer"))
    task.timer_by = None
    task.timer_started_at = None
    task.updated_at = utcnow()
    db.commit()
    return get_task(task_id, db)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
