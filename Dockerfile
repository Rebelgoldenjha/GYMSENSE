# GYMSENSE FastAPI Backend — Render.com Production Dockerfile
# Frontend is deployed separately on Vercel, so this is Python-only.
FROM python:3.11-slim

WORKDIR /app

# Install system libs required by OpenCV & MediaPipe
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    libgl1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender1 \
    libgomp1 \
    libegl1 \
    libgles2 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY gymsense/ ./gymsense/
COPY backend/ ./backend/

# Copy pose model if already downloaded locally (optional — app downloads at startup if missing)
COPY pose_landmarker_lite.task ./

# Non-root user for security
RUN useradd --create-home --shell /bin/bash app && chown -R app:app /app
USER app

ENV PYTHONUNBUFFERED=1

EXPOSE 10000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:${PORT:-10000}/api/health || exit 1

CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
