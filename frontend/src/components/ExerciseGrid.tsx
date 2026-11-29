import type { ExerciseInfo } from "../types/gym";

interface ExerciseGridProps {
  bodyParts: string[];
  activeFilter: string;
  onFilterChange: (part: string) => void;
  exercises: ExerciseInfo[];
  selectedExercise: string;
  onSelectExercise: (name: string) => void;
}

export function ExerciseGrid({
  bodyParts,
  activeFilter,
  onFilterChange,
  exercises,
  selectedExercise,
  onSelectExercise,
}: ExerciseGridProps) {
  const filters = ["All", ...bodyParts];
  const visible =
    activeFilter === "All"
      ? exercises
      : exercises.filter((ex) => ex.targets.includes(activeFilter));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            Live <span className="text-[#06b6d4]">Training</span> Studio
          </h2>
          <p className="text-xs text-[#8b9bb0] mt-0.5">
            Choose a movement, enable your camera, and get real-time form feedback.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filters.map((part) => {
            const active = activeFilter === part;
            return (
              <button
                key={part}
                type="button"
                onClick={() => onFilterChange(part)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  active
                    ? "bg-[#06b6d4] text-[#05080b]"
                    : "bg-[#0c131a] text-[#b2c0d1] border border-[#1a2836] hover:border-[#06b6d4]/50"
                }`}
              >
                {part}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {visible.map((ex) => {
          const selected = ex.name === selectedExercise;
          return (
            <button
              key={ex.name}
              type="button"
              onClick={() => onSelectExercise(ex.name)}
              className={`text-left p-3.5 rounded-xl border transition flex flex-col justify-between gap-2 ${
                selected
                  ? "bg-[#101c26] border-[#06b6d4] shadow-md shadow-[#06b6d4]/15"
                  : "bg-[#0c131a] border-[#1a2836] hover:border-[#2a4054]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#05080b] text-[#38bdf8]">
                  {ex.type}
                </span>
              </div>
              <div>
                <div className="text-sm font-bold text-white truncate">{ex.name}</div>
                <div className="text-[11px] text-[#8b9bb0] truncate">{ex.camera_hint}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
