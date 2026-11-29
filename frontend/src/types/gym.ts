export type ExerciseType = "reps" | "hold";

export interface ExerciseInfo {
  name: string;
  type: ExerciseType;
  camera_hint: string;
  icon: string;
  targets: string[];
  description: string;
  steps: string[];
}

export interface ExercisesResponse {
  body_parts: string[];
  exercises: ExerciseInfo[];
  connections: [number, number][];
}

export interface LandmarkPoint {
  i: number;
  x: number;
  y: number;
  v: number;
}

export interface PoseAnalysis {
  type: "analysis";
  exercise: string;
  stage: string;
  reps: number;
  hold_seconds: number;
  current_angle: number;
  min_angle: number;
  max_angle: number;
  feedback: string;
  feedback_color: string;
  landmarks: LandmarkPoint[];
  model_error: string | null;
}

export interface SessionEntry {
  timestamp: string;
  exercise: string;
  reps: number;
  hold_seconds: number;
  min_angle: number;
  max_angle: number;
  stage: string;
  feedback: string;
  duration: number;
}
