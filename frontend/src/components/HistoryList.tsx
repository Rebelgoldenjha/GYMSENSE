import { Trash2 } from "lucide-react";
import type { SessionEntry } from "../types/gym";

interface HistoryListProps {
  history: SessionEntry[];
  onClear: () => void;
}

export function HistoryList({ history, onClear }: HistoryListProps) {
  if (history.length === 0) return null;

  return (
    <section id="history" className="bg-[#0c131a] border border-[#1a2836] rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#8b9bb0]">
          Saved Sets History
        </h3>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#1a2836] text-[#8b9bb0]">
              <th className="py-2 pr-3">Time</th>
              <th className="py-2 pr-3">Exercise</th>
              <th className="py-2 pr-3">Reps / Hold</th>
              <th className="py-2">Last Feedback</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#14202b]">
            {history.map((item, idx) => (
              <tr key={`${item.timestamp}-${idx}`} className="text-slate-200">
                <td className="py-2 pr-3 font-mono text-[#8b9bb0]">{item.timestamp}</td>
                <td className="py-2 pr-3 font-bold text-white">{item.exercise}</td>
                <td className="py-2 pr-3 text-[#38bdf8] font-bold">
                  {item.hold_seconds > 0 ? `${item.hold_seconds}s` : `${item.reps} reps`}
                </td>
                <td className="py-2 text-[#b2c0d1]">{item.feedback || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
