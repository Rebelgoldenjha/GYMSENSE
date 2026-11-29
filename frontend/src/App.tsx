import { useEffect, useMemo, useState } from "react";
import { createSessionEntry, exportSessions, fetchExercises } from "./api/client";
import { CameraStage } from "./components/CameraStage";
import { ExerciseGrid } from "./components/ExerciseGrid";
import { FeedbackBanner } from "./components/FeedbackBanner";
import { Header } from "./components/Header";
import { HeroSection } from "./components/HeroSection";
import { HistoryList } from "./components/HistoryList";
import { InspiredSection } from "./components/InspiredSection";
import { InstructionsCard } from "./components/InstructionsCard";
import { LifestyleSection } from "./components/LifestyleSection";
import { SidebarStats } from "./components/SidebarStats";
import { usePoseSocket } from "./hooks/usePoseSocket";
import type { ExerciseInfo, SessionEntry } from "./types/gym";

const HISTORY_STORAGE_KEY = "gymsense_session_history_v1";

export default function App() {
  const [bodyParts, setBodyParts] = useState<string[]>([]);
  const [exercises, setExercises] = useState<ExerciseInfo[]>([]);
  const [connections, setConnections] = useState<[number, number][]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedExercise, setSelectedExercise] = useState("Squat");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [history, setHistory] = useState<SessionEntry[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SessionEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    fetchExercises()
      .then((data) => {
        setBodyParts(data.body_parts);
        setExercises(data.exercises);
        setConnections(data.connections);
        if (data.exercises.length > 0) {
          setSelectedExercise(data.exercises[0].name);
        }
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : "Failed to load exercises");
      });
  }, []);

  const currentExercise = useMemo(
    () => exercises.find((e) => e.name === selectedExercise),
    [exercises, selectedExercise]
  );

  const {
    videoRef,
    status,
    error,
    analysis,
    sessionStartTime,
    startCamera,
    stopCamera,
    resetCounters,
  } = usePoseSocket(selectedExercise);

  const totalReps = useMemo(
    () => history.reduce((acc, item) => acc + item.reps, 0) + analysis.reps,
    [history, analysis.reps]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const handleSaveSet = async () => {
    try {
      const entry = await createSessionEntry({
        exercise: analysis.exercise || selectedExercise,
        reps: analysis.reps,
        hold_seconds: analysis.hold_seconds,
        min_angle: analysis.min_angle,
        max_angle: analysis.max_angle,
        stage: analysis.stage,
        feedback: analysis.feedback,
        start_time: sessionStartTime,
      });
      setHistory((prev) => [entry, ...prev].slice(0, 50));
      showToast(`Saved ${entry.exercise} set!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save set");
    }
  };

  const handleExport = async (format: "CSV" | "JSON") => {
    try {
      await exportSessions(history, format);
      showToast(`Exported ${format}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Export failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#05080b] text-white flex flex-col">
      <Header cameraStatus={status} />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-5 py-2.5 rounded-full bg-[#06b6d4] text-[#05080b] text-xs font-extrabold shadow-lg">
          {toast}
        </div>
      )}

      <main className="flex-1">
        <HeroSection totalSets={history.length} totalReps={totalReps} />
        <InspiredSection />

        {/* Live AI Workout Studio */}
        <section id="trainer" className="py-14 border-t border-[#14202b] bg-[#070b10]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
            {loadError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                Backend connection error: {loadError}. Run{" "}
                <code>python -m uvicorn backend.main:app --reload --port 8000</code>.
              </div>
            )}

            <ExerciseGrid
              bodyParts={bodyParts}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              exercises={exercises}
              selectedExercise={selectedExercise}
              onSelectExercise={setSelectedExercise}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-4">
                <CameraStage
                  videoRef={videoRef}
                  status={status}
                  error={error}
                  exercise={currentExercise}
                  analysis={analysis}
                  connections={connections}
                  onStart={startCamera}
                  onStop={stopCamera}
                  onReset={resetCounters}
                  onSaveSet={handleSaveSet}
                />

                <FeedbackBanner
                  feedback={analysis.feedback}
                  color={analysis.feedback_color}
                />

                <InstructionsCard exercise={currentExercise} />
                <HistoryList history={history} onClear={() => setHistory([])} />
              </div>

              <div className="lg:col-span-4">
                <SidebarStats
                  exercise={currentExercise}
                  analysis={analysis}
                  history={history}
                  onExport={handleExport}
                />
              </div>
            </div>
          </div>
        </section>

        <LifestyleSection />
      </main>
    </div>
  );
}
