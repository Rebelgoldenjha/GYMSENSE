import { Clock, Dumbbell, Flame, PersonStanding } from "lucide-react";

interface HeroSectionProps {
  totalSets: number;
  totalReps: number;
}

export function HeroSection({ totalSets, totalReps }: HeroSectionProps) {
  const displaySets = totalSets > 0 ? totalSets : 5;
  const displayPoses = totalReps > 0 ? totalReps : 20;

  return (
    <section id="home" className="relative overflow-hidden pt-10 pb-8 hero-glow">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
            Sculpt <span className="text-[#06b6d4]">Your</span> Body
            <br />
            Elevate <span className="text-[#06b6d4]">Your</span> Spirit
          </h1>
        </div>

        <div className="relative mt-4 flex flex-col items-center justify-center min-h-[380px] sm:min-h-[440px]">
          {/* Left Floating Badges */}
          <div className="hidden sm:flex flex-col gap-8 absolute left-8 md:left-24 top-12 z-20">
            <div className="-rotate-12 w-24 py-3 px-2 rounded-2xl bg-gradient-to-b from-[#06b6d4]/90 to-[#0e4d64]/90 border border-[#38bdf8]/40 text-center shadow-2xl">
              <Clock className="h-4 w-4 text-white mx-auto mb-1" />
              <div className="text-[10px] text-white/85">Hours</div>
              <div className="text-sm font-bold text-white">1.5</div>
            </div>

            <div className="-rotate-12 -translate-x-4 w-24 py-3 px-2 rounded-2xl bg-gradient-to-b from-[#06b6d4]/85 to-[#0c4257]/90 border border-[#38bdf8]/40 text-center shadow-2xl">
              <Dumbbell className="h-4 w-4 text-white mx-auto mb-1" />
              <div className="text-[10px] text-white/85">Sets</div>
              <div className="text-sm font-bold text-white">{displaySets}</div>
            </div>
          </div>

          {/* Right Floating Badges */}
          <div className="hidden sm:flex flex-col gap-8 absolute right-8 md:right-24 top-12 z-20">
            <div className="rotate-12 w-24 py-3 px-2 rounded-2xl bg-gradient-to-b from-[#06b6d4]/90 to-[#0e4d64]/90 border border-[#38bdf8]/40 text-center shadow-2xl">
              <Flame className="h-4 w-4 text-white mx-auto mb-1" />
              <div className="text-[10px] text-white/85">Kcal</div>
              <div className="text-sm font-bold text-white">550</div>
            </div>

            <div className="rotate-12 translate-x-4 w-24 py-3 px-2 rounded-2xl bg-gradient-to-b from-[#06b6d4]/85 to-[#0c4257]/90 border border-[#38bdf8]/40 text-center shadow-2xl">
              <PersonStanding className="h-4 w-4 text-white mx-auto mb-1" />
              <div className="text-[10px] text-white/85">Reps</div>
              <div className="text-sm font-bold text-white">{displayPoses}</div>
            </div>
          </div>

          {/* Athlete Visual */}
          <div className="relative z-10 w-72 sm:w-96 flex justify-center">
            <img
              src="/images/hero-athlete.jpg"
              alt="Athlete training"
              className="w-full h-auto object-contain max-h-[420px] select-none mix-blend-lighten"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05080b] via-[#05080b]/70 to-transparent" />
          </div>

          {/* Bottom Bar */}
          <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 mt-2 z-20">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2.5">
                <span className="h-8 w-8 rounded-full bg-[#0e1924] border-2 border-[#05080b] flex items-center justify-center text-[11px] font-bold text-[#38bdf8]">
                  AK
                </span>
                <span className="h-8 w-8 rounded-full bg-[#152433] border-2 border-[#05080b] flex items-center justify-center text-[11px] font-bold text-white">
                  RS
                </span>
                <span className="h-8 w-8 rounded-full bg-[#1c3042] border-2 border-[#05080b] flex items-center justify-center text-[11px] font-bold text-[#38bdf8]">
                  MJ
                </span>
              </div>
              <div>
                <span className="text-lg font-extrabold text-white">15k+</span>{" "}
                <span className="text-xs text-[#8b9bb0]">Happy Spirits</span>
              </div>
            </div>

            <a
              href="#trainer"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#06b6d4] hover:bg-[#38bdf8] text-[#05080b] text-xs font-extrabold tracking-wide transition shadow-lg shadow-[#06b6d4]/25"
            >
              Lets Start &gt;&gt;&gt;
            </a>
          </div>
        </div>
      </div>

      {/* Exercise Strip */}
      <div className="mt-8 border-y border-[#14202b] bg-[#080d12] py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-around gap-6 text-[#9aaac0] text-xs font-bold tracking-[0.22em] uppercase">
          <span>SQUAT</span>
          <span>PUSH-UP</span>
          <span>PLANK</span>
          <span>LUNGE</span>
          <span>SIT-UP</span>
          <span>GLUTE BRIDGE</span>
        </div>
      </div>
    </section>
  );
}
