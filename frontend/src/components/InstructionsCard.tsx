import type { ExerciseInfo } from "../types/gym";

interface InstructionsCardProps {
  exercise: ExerciseInfo | undefined;
}

export function InstructionsCard({ exercise }: InstructionsCardProps) {
  if (!exercise) return null;

  return (
    <div className="bg-[#0c131a] border border-[#1a2836] rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white">
          How to Perform: {exercise.name}
        </h3>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-[#05080b] border border-[#1a2836] text-[#38bdf8] font-medium">
          {exercise.camera_hint}
        </span>
      </div>

      <p className="text-xs text-[#8b9bb0] leading-relaxed">{exercise.description}</p>

      <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside">
        {exercise.steps.map((step, i) => (
          <li key={i} className="leading-relaxed">
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
