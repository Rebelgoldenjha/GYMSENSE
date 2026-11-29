interface FeedbackBannerProps {
  feedback: string;
  color: string;
}

export function FeedbackBanner({ feedback, color }: FeedbackBannerProps) {
  const normalizedColor = color === "#07b38c" ? "#06b6d4" : color;
  return (
    <div
      className="rounded-xl px-4 py-3.5 border bg-[#0c131a] flex items-center gap-3 transition-colors"
      style={{ borderColor: `${normalizedColor}66` }}
    >
      <span
        className="h-2.5 w-2.5 rounded-full shrink-0"
        style={{ backgroundColor: normalizedColor }}
      />
      <p className="text-sm font-medium text-white">{feedback}</p>
    </div>
  );
}
