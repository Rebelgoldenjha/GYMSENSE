"""
GYMSENSE FastAPI Application Entrypoint.
Serves REST endpoints and real-time WebSocket pose analysis.
When FRONTEND_DIST exists it also serves the React SPA (single-server mode).
"""

import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.routes.exercises import router as exercises_router
from backend.routes.sessions import router as sessions_router
from backend.routes.ws_pose import router as ws_pose_router

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIST = ROOT_DIR / "frontend" / "dist"


def _get_allowed_origins() -> list[str]:
    """Build CORS allowed-origins list from env var.
    Accepts '*' or a comma-separated list of URLs.
    Always adds localhost origins for local development.
    """
    raw = os.getenv("GYMSENSE_CORS_ORIGINS", "*")
    if raw.strip() == "*":
        return ["*"]
    origins = [o.strip() for o in raw.split(",") if o.strip()]
    # Always allow local dev
    local_dev = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ]
    for dev in local_dev:
        if dev not in origins:
            origins.append(dev)
    return origins


def create_app() -> FastAPI:
    app = FastAPI(
        title="GYMSENSE API",
        version="2.0.0",
        description="Real-time AI biomechanical pose analysis & workout tracking backend.",
    )

    allow_origins = _get_allowed_origins()

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=(allow_origins != ["*"]),
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health", tags=["health"])
    def healthcheck():
        return {"status": "ok", "service": "gymsense-api", "version": "2.0.0"}

    app.include_router(exercises_router)
    app.include_router(sessions_router)
    app.include_router(ws_pose_router)

    # Optional: serve compiled React SPA in single-server mode
    if FRONTEND_DIST.is_dir() and (FRONTEND_DIST / "index.html").is_file():
        assets_dir = FRONTEND_DIST / "assets"
        if assets_dir.is_dir():
            app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

        @app.get("/{full_path:path}", include_in_schema=False)
        def serve_spa(full_path: str):
            candidate = FRONTEND_DIST / full_path
            if full_path and candidate.is_file():
                return FileResponse(str(candidate))
            return FileResponse(str(FRONTEND_DIST / "index.html"))

    return app


app = create_app()
