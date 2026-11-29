"""Real-time WebSocket pose analysis endpoint."""

import asyncio
import base64
import json
import time

import cv2
import numpy as np
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from mediapipe import Image as MpImage, ImageFormat

from gymsense.config import get_logger
from gymsense.constants import COLOR_WARN, EXERCISES
from gymsense.model_loader import create_pose_landmarker
from gymsense.pose_analyzer import ANALYZERS, get_points_from_landmarks, initial_stage_for

logger = get_logger(__name__)
router = APIRouter(tags=["pose"])


def _make_state(exercise_name: str) -> dict:
    return {
        "exercise": exercise_name,
        "stage": initial_stage_for(exercise_name),
        "reps": 0,
        "min_angle": 180,
        "max_angle": 0,
        "current_angle": 0,
        "hold_seconds": 0.0,
        "last_tick": time.time(),
        "last_ts_ms": 0,
        "_smooth_angle": None,
        "feedback": "Get in position...",
        "feedback_color": COLOR_WARN,
    }


def _decode_jpeg(raw_bytes: bytes):
    arr = np.frombuffer(raw_bytes, dtype=np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)


def _decode_base64_frame(data_url: str):
    payload = data_url.split(",", 1)[-1]
    return _decode_jpeg(base64.b64decode(payload))


def _analyze_frame(landmarker, frame_bgr, state: dict) -> dict:
    h, w, _ = frame_bgr.shape
    rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
    mp_image = MpImage(image_format=ImageFormat.SRGB, data=rgb)

    now_ms = int(time.time() * 1000)
    ts_ms = max(state["last_ts_ms"] + 1, now_ms)
    state["last_ts_ms"] = ts_ms

    ex_name = state["exercise"]
    cfg = EXERCISES.get(ex_name, {"type": "reps"})
    result = landmarker.detect_for_video(mp_image, ts_ms)

    feedback, fcolor = "No person detected — step into frame", COLOR_WARN
    landmarks_out = []

    if result.pose_landmarks and len(result.pose_landmarks) > 0:
        landmarks = result.pose_landmarks[0]
        pts = get_points_from_landmarks(landmarks, w, h)
        feedback, fcolor = ANALYZERS[ex_name](pts, state)

        for idx in range(11, min(29, len(landmarks))):
            lm = landmarks[idx]
            vis = float(getattr(lm, "visibility", 1.0) or 0.0)
            landmarks_out.append({
                "i": idx,
                "x": round(float(lm.x), 4),
                "y": round(float(lm.y), 4),
                "v": round(vis, 3),
            })
    elif cfg.get("type") == "hold":
        state["last_tick"] = time.time()

    state["feedback"] = feedback
    state["feedback_color"] = fcolor

    return {
        "type": "analysis",
        "exercise": ex_name,
        "stage": state["stage"],
        "reps": state["reps"],
        "hold_seconds": round(state["hold_seconds"], 1),
        "current_angle": state["current_angle"],
        "min_angle": state["min_angle"],
        "max_angle": state["max_angle"],
        "feedback": feedback,
        "feedback_color": fcolor,
        "landmarks": landmarks_out,
        "model_error": None,
    }


def _snapshot(state: dict, model_error=None) -> dict:
    return {
        "type": "analysis",
        "exercise": state["exercise"],
        "stage": state["stage"],
        "reps": state["reps"],
        "hold_seconds": round(state["hold_seconds"], 1),
        "current_angle": state["current_angle"],
        "min_angle": state["min_angle"],
        "max_angle": state["max_angle"],
        "feedback": state["feedback"],
        "feedback_color": state["feedback_color"],
        "landmarks": [],
        "model_error": model_error,
    }


@router.websocket("/ws/pose")
async def pose_websocket(websocket: WebSocket, exercise: str = "Squat"):
    """Stream webcam frames and receive real-time pose landmarks, reps, and form feedback."""
    await websocket.accept()
    initial_ex = exercise if exercise in EXERCISES else "Squat"
    state = _make_state(initial_ex)

    landmarker, model_error = await asyncio.to_thread(create_pose_landmarker)
    if model_error or landmarker is None:
        await websocket.send_json(_snapshot(state, model_error=model_error or "Model failed to load"))
        await websocket.close(code=1011)
        return

    await websocket.send_json(_snapshot(state))

    try:
        while True:
            message = await websocket.receive()

            if message.get("type") == "websocket.disconnect":
                break

            frame_bgr = None
            if message.get("bytes"):
                frame_bgr = await asyncio.to_thread(_decode_jpeg, message["bytes"])
            elif message.get("text"):
                try:
                    data = json.loads(message["text"])
                except json.JSONDecodeError:
                    continue

                msg_type = data.get("type")
                if msg_type == "set_exercise":
                    new_ex = data.get("exercise")
                    if new_ex in EXERCISES and new_ex != state["exercise"]:
                        last_ts = state["last_ts_ms"]
                        state = _make_state(new_ex)
                        state["last_ts_ms"] = last_ts
                        await websocket.send_json(_snapshot(state))
                    continue

                if msg_type == "reset":
                    last_ts = state["last_ts_ms"]
                    state = _make_state(state["exercise"])
                    state["last_ts_ms"] = last_ts
                    await websocket.send_json(_snapshot(state))
                    continue

                if msg_type == "frame" and data.get("image"):
                    frame_bgr = await asyncio.to_thread(_decode_base64_frame, data["image"])

            if frame_bgr is None:
                continue

            payload = await asyncio.to_thread(_analyze_frame, landmarker, frame_bgr, state)
            await websocket.send_json(payload)

    except WebSocketDisconnect:
        logger.info("Pose WebSocket disconnected")
    except Exception:
        logger.exception("Unexpected error in pose WebSocket")
    finally:
        try:
            landmarker.close()
        except Exception:
            pass
