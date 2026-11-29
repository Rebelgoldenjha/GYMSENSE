import { Activity, Dumbbell, Flame } from "lucide-react";

const PILLARS = [
  {
    title: "Personalized Training",
    description: "Structured bodyweight routines tailored to your strength goals",
    icon: Dumbbell,
  },
  {
    title: "Form Guidance",
    description: "Real-time joint tracking and posture feedback on every rep",
    icon: Flame,
  },
  {
    title: "Real Results",
    description: "Track reps, hold duration, and see measurable progression",
    icon: Activity,
  },
];

export function InspiredSection() {
  return (
    <section id="programs" className="py-16 bg-[#05080b]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Inspired to
            <br />
            <span className="text-[#06b6d4]">Inspire Your Best Self</span>
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#8b9bb0]">
            We&apos;re Your Partner In Achieving A Healthier, Stronger, And More Confident You.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-[#0c131a] border border-[#1a2836] hover:border-[#06b6d4]/50 rounded-xl p-8 text-center transition"
              >
                <div className="flex justify-center mb-5">
                  <Icon className="h-10 w-10 text-[#06b6d4]" strokeWidth={2} />
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs text-[#8b9bb0] leading-relaxed max-w-[220px] mx-auto">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
