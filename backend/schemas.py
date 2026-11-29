"""Pydantic schemas for GYMSENSE REST API."""

from typing import Literal, Optional
from pydantic import BaseModel, Field


class ExerciseInfo(BaseModel):
    name: str
    type: Literal["reps", "hold"]
    camera_hint: str
    icon: str
    targets: list[str]
    description: str
    steps: list[str]


class ExercisesResponse(BaseModel):
    body_parts: list[str]
    exercises: list[ExerciseInfo]
    connections: list[tuple[int, int]]


class SessionBuildRequest(BaseModel):
    exercise: str = Field(..., min_length=1)
    reps: int = 0
    hold_seconds: float = 0.0
    min_angle: float = 180.0
    max_angle: float = 0.0
    stage: str = "up"
    feedback: str = ""
    start_time: Optional[float] = None


class SessionEntry(BaseModel):
    timestamp: str
    exercise: str
    reps: int
    hold_seconds: float
    min_angle: float
    max_angle: float
    stage: str
    feedback: str
    duration: int = 0


class ExportRequest(BaseModel):
    entries: list[SessionEntry]
    format: Literal["CSV", "JSON"] = "JSON"
