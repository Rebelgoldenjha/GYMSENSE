import { Download, Flame, Timer, Trophy } from "lucide-react";
import type { ExerciseInfo, PoseAnalysis, SessionEntry } from "../types/gym";

interface SidebarStatsProps {
  exercise: ExerciseInfo | undefined;
  analysis: PoseAnalysis;
  history: SessionEntry[];
  onExport: (format: "CSV" | "JSON") => void;
}

export function SidebarStats({
  exercise,
  analysis,
  history,
  onExport,
}: SidebarStatsProps) {
  const isHold = exercise?.type === "hold";
  const totalReps = history.reduce((acc, item) => acc + item.reps, 0);
  const totalHold = history.reduce((acc, item) => acc + item.hold_seconds, 0);

  return (
    <aside className="space-y-4">
      <div className="bg-[#0c131a] border border-[#1a2836] rounded-xl p-5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#8b9bb0]">
          Live Set Metrics
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#070b0f] border border-[#1a2836] rounded-lg p-3">
            <div className="text-[11px] text-[#8b9bb0] flex items-center gap-1.5">
              {isHold ? <Timer className="h-3.5 w-3.5 text-[#06b6d4]" /> : <Flame className="h-3.5 w-3.5 text-[#06b6d4]" />}
              {isHold ? "Hold Time" : "Reps"}
            </div>
            <div className="text-2xl font-extrabold text-[#38bdf8] mt-1">
              {isHold ? `${analysis.hold_seconds.toFixed(1)}s` : analysis.reps}
            </div>
          </div>

          <div className="bg-[#070b0f] border border-[#1a2836] rounded-lg p-3">
            <div className="text-[11px] text-[#8b9bb0]">Stage</div>
            <div className="text-lg font-bold text-white capitalize mt-1.5">
              {analysis.stage}
            </div>
          </div>

          <div className="bg-[#070b0f] border border-[#1a2836] rounded-lg p-3">
            <div className="text-[11px] text-[#8b9bb0]">Joint Angle</div>
            <div className="text-lg font-bold text-white mt-1">
              {analysis.current_angle > 0 ? `${Math.round(analysis.current_angle)}°` : "—"}
            </div>
          </div>

          <div className="bg-[#070b0f] border border-[#1a2836] rounded-lg p-3">
            <div className="text-[11px] text-[#8b9bb0]">Target</div>
            <div className="text-xs font-semibold text-slate-200 mt-1.5 truncate">
              {exercise?.targets.join(", ") ?? "—"}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0c131a] border border-[#1a2836] rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#8b9bb0]">
            Workout Summary
          </h3>
          <Trophy className="h-4 w-4 text-[#06b6d4]" />
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#8b9bb0]">Saved Sets</span>
            <span className="font-bold text-white">{history.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8b9bb0]">Total Reps</span>
            <span className="font-bold text-white">{totalReps}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8b9bb0]">Total Plank Hold</span>
            <span className="font-bold text-white">{totalHold.toFixed(1)}s</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => onExport("CSV")}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#070b0f] hover:bg-[#101c26] disabled:opacity-40 border border-[#1a2836] text-xs font-semibold text-white transition"
          >
            <Download className="h-3.5 w-3.5 text-[#06b6d4]" />
            CSV
          </button>
          <button
            type="button"
            disabled={history.length === 0}
            onClick={() => onExport("JSON")}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#070b0f] hover:bg-[#101c26] disabled:opacity-40 border border-[#1a2836] text-xs font-semibold text-white transition"
          >
            <Download className="h-3.5 w-3.5 text-[#06b6d4]" />
            JSON
          </button>
        </div>
      </div>
    </aside>
  );
}
