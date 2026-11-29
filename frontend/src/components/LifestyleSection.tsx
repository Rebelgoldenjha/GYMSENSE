import { Award, CheckCircle2, Clock, Dumbbell, MessageSquare, Target } from "lucide-react";

const BENEFITS = [
  {
    title: "Certified Biomechanics",
    desc: "Angle-based rep validation built around safe joint mechanics.",
    icon: Award,
  },
  {
    title: "Personalized For Every Level",
    desc: "7 bodyweight movements covering legs, core, chest, and cardio.",
    icon: CheckCircle2,
  },
  {
    title: "Zero Extra Hardware",
    desc: "Train cleanly from any webcam with instant skeletal tracking.",
    icon: Dumbbell,
  },
  {
    title: "Live Form Corrections",
    desc: "Immediate visual cues when depth, posture, or alignment slips.",
    icon: MessageSquare,
  },
  {
    title: "Flexible Training Time",
    desc: "Start a guided session anytime and save sets to your history.",
    icon: Clock,
  },
  {
    title: "Real Progress, Real Results",
    desc: "Export your complete workout logs to CSV or JSON in one click.",
    icon: Target,
  },
];

export function LifestyleSection() {
  return (
    <section id="features" className="py-16 section-glow-left border-t border-[#14202b]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-sm">
            <img
              src="/images/lifestyle-athlete.jpg"
              alt="Athletic training lifestyle"
              className="w-full h-auto object-contain max-h-[480px] select-none mix-blend-lighten"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#05080b] to-transparent" />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Transform Your Workout Into a Lifestyle That Fuels Your Progress
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#0c131a] border border-[#1a2836] rounded-xl p-5 space-y-2.5"
                >
                  <Icon className="h-4 w-4 text-[#06b6d4]" />
                  <h3 className="text-sm font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#8b9bb0] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
