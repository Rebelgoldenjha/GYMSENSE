import { PhoneCall } from "lucide-react";
import type { CameraStatus } from "../hooks/usePoseSocket";

interface HeaderProps {
  cameraStatus: CameraStatus;
}

export function Header({ cameraStatus }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#05080b]/90 backdrop-blur-md border-b border-[#14202b]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <a href="#home" className="flex items-center gap-2.5 shrink-0">
          <div className="bg-white/95 rounded-lg px-2.5 py-1 shadow-sm">
            <img
              src="/images/logo.png"
              alt="GYMSENSE Virtual Gym Trainer"
              className="h-9 w-auto object-contain"
            />
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#b2c0d1]">
          <a href="#home" className="hover:text-white transition">
            Home
          </a>
          <a href="#programs" className="hover:text-white transition">
            Programs
          </a>
          <a href="#trainer" className="hover:text-white transition">
            Trainer
          </a>
          <a href="#features" className="hover:text-white transition">
            About
          </a>
          <a href="#history" className="hover:text-white transition">
            History
          </a>
        </nav>

        <a
          href="#trainer"
          className="flex items-center gap-3 text-right group shrink-0"
        >
          <div className="hidden sm:block leading-tight">
            <div className="text-[10px] text-[#8b9bb0]">
              {cameraStatus === "active" ? "Session Status" : "Live Coach"}
            </div>
            <div className="text-xs font-semibold text-white">
              {cameraStatus === "active" ? "Tracking Active" : "Start Training"}
            </div>
          </div>
          <div className="h-9 w-9 rounded-full bg-[#06b6d4] text-[#05080b] flex items-center justify-center group-hover:scale-105 transition">
            <PhoneCall className="h-4 w-4" />
          </div>
        </a>
      </div>
    </header>
  );
}
