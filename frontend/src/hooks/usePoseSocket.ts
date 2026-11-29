import { useCallback, useEffect, useRef, useState } from "react";
import { buildPoseWsUrl } from "../api/client";
import type { PoseAnalysis } from "../types/gym";

export type CameraStatus = "idle" | "connecting" | "active" | "error";

const INITIAL_ANALYSIS: PoseAnalysis = {
  type: "analysis",
  exercise: "Squat",
  stage: "up",
  reps: 0,
  hold_seconds: 0,
  current_angle: 0,
  min_angle: 180,
  max_angle: 0,
  feedback: "Start the camera and step into frame",
  feedback_color: "#f6ae2d",
  landmarks: [],
  model_error: null,
};

export function usePoseSocket(selectedExercise: string) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const awaitingResponseRef = useRef(false);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PoseAnalysis>({
    ...INITIAL_ANALYSIS,
    exercise: selectedExercise,
  });
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);

  const stopCamera = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore close errors
      }
      wsRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    awaitingResponseRef.current = false;
    setStatus("idle");
  }, []);

  const startCamera = useCallback(async () => {
    if (status === "active" || status === "connecting") return;
    setError(null);
    setStatus("connecting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const ws = new WebSocket(buildPoseWsUrl(selectedExercise));
      ws.binaryType = "arraybuffer";
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus("active");
        setSessionStartTime(Date.now() / 1000);
        awaitingResponseRef.current = false;

        if (!captureCanvasRef.current) {
          captureCanvasRef.current = document.createElement("canvas");
        }

        // Send mirrored, resized JPEG frames (~12 FPS) with backpressure guard
        timerRef.current = window.setInterval(() => {
          const video = videoRef.current;
          const canvas = captureCanvasRef.current;
          if (!video || !canvas || ws.readyState !== WebSocket.OPEN) return;
          if (video.readyState < 2 || awaitingResponseRef.current) return;

          const targetW = 480;
          const aspect = video.videoHeight > 0 ? video.videoHeight / video.videoWidth : 0.75;
          const targetH = Math.round(targetW * aspect);
          canvas.width = targetW;
          canvas.height = targetH;

          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          // Mirror horizontally to match natural webcam preview
          ctx.save();
          ctx.translate(targetW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, targetW, targetH);
          ctx.restore();

          awaitingResponseRef.current = true;
          canvas.toBlob(
            (blob) => {
              if (!blob || ws.readyState !== WebSocket.OPEN) {
                awaitingResponseRef.current = false;
                return;
              }
              blob.arrayBuffer().then((buf) => {
                if (ws.readyState === WebSocket.OPEN) {
                  ws.send(buf);
                } else {
                  awaitingResponseRef.current = false;
                }
              });
            },
            "image/jpeg",
            0.72
          );
        }, 85);
      };

      ws.onmessage = (event) => {
        awaitingResponseRef.current = false;
        try {
          const data = JSON.parse(event.data) as PoseAnalysis;
          if (data.model_error) {
            setError(data.model_error);
          }
          setAnalysis(data);
        } catch {
          // ignore malformed frames
        }
      };

      ws.onerror = () => {
        setError("WebSocket connection error. Ensure backend server is running.");
        setStatus("error");
      };

      ws.onclose = () => {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        awaitingResponseRef.current = false;
        setStatus((prev) => (prev === "error" ? "error" : "idle"));
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not access webcam";
      setError(`Camera error: ${msg}`);
      stopCamera();
      setStatus("error");
    }
  }, [selectedExercise, status, stopCamera]);

  // Sync exercise selection over live WebSocket when user switches exercises
  useEffect(() => {
    setAnalysis((prev) => ({
      ...INITIAL_ANALYSIS,
      exercise: selectedExercise,
      feedback: status === "active" ? "Switching exercise..." : INITIAL_ANALYSIS.feedback,
      landmarks: prev.landmarks,
    }));

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "set_exercise", exercise: selectedExercise }));
      setSessionStartTime(Date.now() / 1000);
    }
  }, [selectedExercise]);

  const resetCounters = useCallback(() => {
    setAnalysis((prev) => ({
      ...INITIAL_ANALYSIS,
      exercise: selectedExercise,
      landmarks: prev.landmarks,
    }));
    setSessionStartTime(Date.now() / 1000);
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "reset" }));
    }
  }, [selectedExercise]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    status,
    error,
    analysis,
    sessionStartTime,
    startCamera,
    stopCamera,
    resetCounters,
  };
}
