"""
GYMSENSE FastAPI Application Entrypoint.
Serves REST endpoints, real-time WebSocket pose analysis, and (when built) the React SPA.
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


def create_app() -> FastAPI:
    app = FastAPI(
        title="GYMSENSE API",
        version="2.0.0",
        description="Real-time AI biomechanical pose analysis & workout tracking backend.",
    )

    cors_raw = os.getenv("GYMSENSE_CORS_ORIGINS", "*")
    allow_origins = [o.strip() for o in cors_raw.split(",") if o.strip()] or ["*"]

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=allow_origins != ["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/api/health", tags=["health"])
    def healthcheck():
        return {"status": "ok", "service": "gymsense-api"}

    app.include_router(exercises_router)
    app.include_router(sessions_router)
    app.include_router(ws_pose_router)

    # Serve compiled React SPA in single-server deployments (e.g. Render Docker)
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
