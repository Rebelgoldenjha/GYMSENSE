import { useEffect, useRef, type RefObject } from "react";
import { Camera, CameraOff, RotateCcw, Save } from "lucide-react";
import type { CameraStatus } from "../hooks/usePoseSocket";
import type { ExerciseInfo, PoseAnalysis } from "../types/gym";

interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement>;
  status: CameraStatus;
  error: string | null;
  exercise: ExerciseInfo | undefined;
  analysis: PoseAnalysis;
  connections: [number, number][];
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  onSaveSet: () => void;
}

export function CameraStage({
  videoRef,
  status,
  error,
  exercise,
  analysis,
  connections,
  onStart,
  onStop,
  onReset,
  onSaveSet,
}: CameraStageProps) {
  const overlayRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || 640));
    const h = Math.max(240, Math.round(rect.height || 480));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    if (status !== "active" || analysis.landmarks.length === 0) return;

    const byIdx = new Map(analysis.landmarks.map((lm) => [lm.i, lm]));

    // Draw skeleton connections in Electric Cyan
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#06b6d4";
    for (const [a, b] of connections) {
      const pa = byIdx.get(a);
      const pb = byIdx.get(b);
      if (pa && pb && pa.v >= 0.35 && pb.v >= 0.35) {
        ctx.beginPath();
        ctx.moveTo(pa.x * w, pa.y * h);
        ctx.lineTo(pb.x * w, pb.y * h);
        ctx.stroke();
      }
    }

    // Draw visible joints
    for (const lm of analysis.landmarks) {
      if (lm.v < 0.35) continue;
      const x = lm.x * w;
      const y = lm.y * h;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#38bdf8";
      ctx.stroke();
    }
  }, [analysis.landmarks, connections, status]);

  const isHold = exercise?.type === "hold";
  const counterLabel = isHold
    ? `HOLD: ${Math.floor(analysis.hold_seconds)}s`
    : `REPS: ${analysis.reps}`;

  return (
    <div className="bg-[#0c131a] border border-[#1a2836] rounded-xl overflow-hidden">
      <div className="relative aspect-video bg-[#030508] flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover scale-x-[-1] ${
            status === "active" ? "opacity-100" : "opacity-0"
          }`}
        />

        <canvas
          ref={overlayRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {status === "active" && (
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between px-4 py-2 rounded-lg bg-[#05080b]/80 backdrop-blur-md border border-[#1a2836]">
            <div className="text-sm font-bold text-white">
              {analysis.exercise} <span className="text-[#8b9bb0] mx-1.5">|</span>{" "}
              <span className="text-[#38bdf8]">{counterLabel}</span>
            </div>
            {analysis.current_angle > 0 && (
              <div className="text-xs font-mono text-white bg-[#101c26] border border-[#1a2836] px-2.5 py-1 rounded">
                {Math.round(analysis.current_angle)}°
              </div>
            )}
          </div>
        )}

        {status !== "active" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-3">
            <div className="h-12 w-12 rounded-full bg-[#101c26] border border-[#1a2836] flex items-center justify-center text-[#06b6d4]">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base font-bold text-white">
                {status === "connecting"
                  ? "Starting camera & loading pose model..."
                  : `Ready for ${exercise?.name ?? "Workout"}`}
              </p>
              <p className="text-xs text-[#8b9bb0] mt-1">
                {exercise?.camera_hint ?? "Position your full body in view"}
              </p>
            </div>
            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-2 rounded-lg max-w-md">
                {error}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 border-t border-[#1a2836] bg-[#080d12] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {status === "active" ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition"
            >
              <CameraOff className="h-4 w-4" />
              Stop Camera
            </button>
          ) : (
            <button
              type="button"
              onClick={onStart}
              disabled={status === "connecting"}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#06b6d4] hover:bg-[#38bdf8] disabled:opacity-60 text-[#05080b] text-xs font-extrabold transition"
            >
              <Camera className="h-4 w-4" />
              {status === "connecting" ? "Connecting..." : "Start Camera"}
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0c131a] hover:bg-[#14202b] border border-[#1a2836] text-white text-xs font-semibold transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={onSaveSet}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#101c26] hover:bg-[#162736] border border-[#06b6d4]/40 text-[#38bdf8] text-xs font-bold transition"
        >
          <Save className="h-3.5 w-3.5" />
          Save Set
        </button>
      </div>
    </div>
  );
}
