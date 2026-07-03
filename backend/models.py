from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True)
    name = Column(String(80), unique=True, nullable=False)
    designation = Column(String(120), nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class Epic(Base):
    __tablename__ = "epics"

    id = Column(Integer, primary_key=True)
    name = Column(String(160), nullable=False)
    description = Column(Text, default="")
    color = Column(String(9), default="#7048e8")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    tasks = relationship("Task", back_populates="epic")

    @property
    def key(self):
        return f"EP-{self.id}"


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    epic_id = Column(Integer, ForeignKey("epics.id"), nullable=True)
    priority = Column(String(20), default="Medium")
    status = Column(String(30), default="Backlog")
    assignee = Column(String(80), default="Unassigned")
    estimate_hrs = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)
    timer_by = Column(String(80), nullable=True)
    timer_started_at = Column(DateTime(timezone=True), nullable=True)

    epic = relationship("Epic", back_populates="tasks")
    comments = relationship(
        "Comment", back_populates="task", cascade="all, delete-orphan",
        order_by="Comment.created_at",
    )
    worklogs = relationship(
        "Worklog", back_populates="task", cascade="all, delete-orphan",
        order_by="Worklog.created_at",
    )

    @property
    def key(self):
        return f"PV-{self.id}"


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True)
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False)
    author = Column(String(80), nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    task = relationship("Task", back_populates="comments")


class Worklog(Base):
    __tablename__ = "worklogs"

    id = Column(Integer, primary_key=True)
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False)
    by = Column(String(80), nullable=False)
    seconds = Column(Integer, nullable=False)
    kind = Column(String(20), default="timer")  # timer | manual
    created_at = Column(DateTime(timezone=True), default=utcnow)

    task = relationship("Task", back_populates="worklogs")
