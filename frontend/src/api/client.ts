import type { ExercisesResponse, SessionEntry } from "../types/gym";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") || "";

export function buildPoseWsUrl(exercise: string): string {
  const explicitWs = (import.meta.env.VITE_WS_URL as string | undefined)?.replace(/\/$/, "");
  if (explicitWs) {
    return `${explicitWs}/ws/pose?exercise=${encodeURIComponent(exercise)}`;
  }
  if (API_BASE) {
    const wsBase = API_BASE.replace(/^http/, "ws");
    return `${wsBase}/ws/pose?exercise=${encodeURIComponent(exercise)}`;
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.host}/ws/pose?exercise=${encodeURIComponent(exercise)}`;
}

export async function fetchExercises(): Promise<ExercisesResponse> {
  const res = await fetch(`${API_BASE}/api/exercises`);
  if (!res.ok) {
    throw new Error(`Failed to load exercises (${res.status})`);
  }
  return res.json();
}

export async function createSessionEntry(payload: {
  exercise: string;
  reps: number;
  hold_seconds: number;
  min_angle: number;
  max_angle: number;
  stage: string;
  feedback: string;
  start_time?: number | null;
}): Promise<SessionEntry> {
  const res = await fetch(`${API_BASE}/api/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Failed to save session (${res.status})`);
  }
  return res.json();
}

export async function exportSessions(entries: SessionEntry[], format: "CSV" | "JSON"): Promise<void> {
  const res = await fetch(`${API_BASE}/api/export`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries, format }),
  });
  if (!res.ok) {
    throw new Error(`Export failed (${res.status})`);
  }
  const blob = await res.blob();
  const ext = format.toLowerCase();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gymsense_sessions.${ext}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
