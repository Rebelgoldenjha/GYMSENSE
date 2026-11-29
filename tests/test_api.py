"""Integration tests for the GYMSENSE FastAPI backend."""

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_healthcheck():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_list_exercises():
    res = client.get("/api/exercises")
    assert res.status_code == 200
    data = res.json()
    assert len(data["exercises"]) == 7
    names = {ex["name"] for ex in data["exercises"]}
    assert {"Squat", "Push-up", "Plank", "Lunge", "Sit-up", "Jumping Jack", "Glute Bridge"} == names
    assert len(data["connections"]) > 0


def test_create_session_and_export():
    payload = {
        "exercise": "Squat",
        "reps": 12,
        "hold_seconds": 0.0,
        "min_angle": 92.5,
        "max_angle": 175.0,
        "stage": "up",
        "feedback": "Excellent depth! Rep counted.",
    }
    res = client.post("/api/sessions", json=payload)
    assert res.status_code == 200
    entry = res.json()
    assert entry["exercise"] == "Squat"
    assert entry["reps"] == 12

    csv_res = client.post("/api/export", json={"entries": [entry], "format": "CSV"})
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "Squat" in csv_res.text

    json_res = client.post("/api/export", json={"entries": [entry], "format": "JSON"})
    assert json_res.status_code == 200
    assert "application/json" in json_res.headers["content-type"]
    assert "Squat" in json_res.text


def test_invalid_exercise_rejected():
    res = client.post("/api/sessions", json={"exercise": "UnknownMove"})
    assert res.status_code == 400
