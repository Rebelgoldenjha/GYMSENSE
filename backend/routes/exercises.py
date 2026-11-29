"""Exercise metadata endpoints."""

from fastapi import APIRouter

from backend.schemas import ExerciseInfo, ExercisesResponse
from gymsense.constants import BODY_PARTS, EXERCISES, POSE_CONNECTIONS

router = APIRouter(prefix="/api", tags=["exercises"])


@router.get("/exercises", response_model=ExercisesResponse)
def list_exercises():
    """Return all supported exercises, body part categories, and pose skeleton connections."""
    items = [
        ExerciseInfo(
            name=name,
            type=cfg["type"],
            camera_hint=cfg["camera_hint"],
            icon=cfg["icon"],
            targets=cfg["targets"],
            description=cfg["description"],
            steps=cfg["steps"],
        )
        for name, cfg in EXERCISES.items()
    ]
    return ExercisesResponse(
        body_parts=BODY_PARTS,
        exercises=items,
        connections=POSE_CONNECTIONS,
    )
