"""Session summary and CSV/JSON export endpoints."""

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from backend.schemas import ExportRequest, SessionBuildRequest, SessionEntry
from gymsense.constants import EXERCISES
from gymsense.export_service import build_session_entry, serialize_sessions

router = APIRouter(prefix="/api", tags=["sessions"])


@router.post("/sessions", response_model=SessionEntry)
def create_session_entry(payload: SessionBuildRequest):
    """Normalize and timestamp a completed workout set."""
    if payload.exercise not in EXERCISES:
        raise HTTPException(status_code=400, detail=f"Unsupported exercise: {payload.exercise}")
    entry = build_session_entry(payload.model_dump())
    return SessionEntry(**entry)


@router.post("/export")
def export_sessions(payload: ExportRequest):
    """Serialize session entries into downloadable CSV or JSON."""
    if not payload.entries:
        raise HTTPException(status_code=400, detail="No session entries to export")

    raw_entries = [entry.model_dump() for entry in payload.entries]
    content, media_type, ext = serialize_sessions(raw_entries, payload.format)
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="gymsense_sessions.{ext}"'},
    )
