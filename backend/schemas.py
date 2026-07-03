from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, ConfigDict


# ---------- employees ----------
class EmployeeCreate(BaseModel):
    name: str
    designation: str


class EmployeeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    designation: str
    created_at: datetime


# ---------- epics ----------
class EpicCreate(BaseModel):
    name: str
    description: str = ""
    color: str = "#7048e8"


class EpicOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    key: str
    name: str
    description: str
    color: str
    created_at: datetime


# ---------- comments / worklogs ----------
class CommentCreate(BaseModel):
    author: str
    text: str


class CommentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    author: str
    text: str
    created_at: datetime


class WorklogCreate(BaseModel):
    by: str
    minutes: float


class WorklogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    by: str
    seconds: int
    kind: str
    created_at: datetime


# ---------- tasks ----------
class TaskCreate(BaseModel):
    title: str
    description: str = ""
    epic_id: Optional[int] = None
    priority: str = "Medium"
    status: str = "Backlog"
    assignee: str = "Unassigned"
    estimate_hrs: Optional[float] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    epic_id: Optional[int] = None
    clear_epic: Optional[bool] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    assignee: Optional[str] = None
    estimate_hrs: Optional[float] = None


class TimerStart(BaseModel):
    by: str


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    key: str
    title: str
    description: str
    epic_id: Optional[int]
    priority: str
    status: str
    assignee: str
    estimate_hrs: Optional[float]
    created_at: datetime
    updated_at: datetime
    timer_by: Optional[str]
    timer_started_at: Optional[datetime]
    comments: List[CommentOut] = []
    worklogs: List[WorklogOut] = []
