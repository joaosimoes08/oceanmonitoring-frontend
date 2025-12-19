import { GlassCard } from "@/components/ui/glass-card";
import { Zap, Waves, Activity, ArrowUp } from "lucide-react";

interface EnergyBarProps {
  unitName?: string;
  data?: {
    height: string;
    tide: string;
    period: number;
    power: number;
  };
}

export function EnergyBar({
  unitName = "Wave Unit 01",
  data = { height: "2.5", tide: "1.2", period: 10, power: 450 }
}: EnergyBarProps) {
  return (
    <GlassCard className="flex flex-col sm:flex-row items-center justify-between py-2 px-3 sm:py-3 sm:px-6 bg-slate-900/90 border border-white/10 h-full rounded-xl backdrop-blur-md gap-2 sm:gap-0 max-w-full">

      {/* Left Section: Wave Unit Status */}
      <div className="flex items-center gap-2 sm:gap-8 flex-1 w-full sm:w-auto justify-between sm:justify-start">

        {/* Wave Unit Name - Hidden on mobile as picker shows it */}
        <div className="flex flex-col gap-1 flex-1 sm:flex-none sm:min-w-[140px]">
          <div className="flex items-center gap-2 hidden sm:flex">
            <Waves className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
            <span className="text-[10px] sm:text-xs font-bold text-white uppercase">{unitName}</span>
          </div>
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <span className="text-[9px] sm:text-[10px] text-slate-400 hidden sm:inline">Height</span>
            {/* Progress bar hidden on mobile */}
            <div className="flex-1 h-1 bg-slate-700 rounded-full relative min-w-[40px] hidden sm:block">
              <div className="absolute left-0 top-0 h-full w-[70%] bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" />
              <div className="absolute left-[70%] top-1/2 -translate-y-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full shadow" />
            </div>
            <div className="flex flex-col sm:flex-row items-center">
              <Waves className="w-3 h-3 text-cyan-400 sm:hidden mb-0.5" />
              <span className="text-xs sm:text-xs font-bold text-white">{data.height}m</span>
            </div>
          </div>
        </div>

        {/* Tide Level */}
        <div className="flex flex-col gap-1 flex-1 sm:flex-none sm:min-w-[140px]">
          <div className="flex items-center gap-2 hidden sm:flex">
            <ArrowUp className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
            <span className="text-[10px] sm:text-xs font-bold text-white uppercase">+{data.tide}m</span>
          </div>
          <div className="flex items-center gap-2 justify-center sm:justify-start">
            <span className="text-[9px] sm:text-[10px] text-slate-400 hidden sm:inline">Tide</span>
            {/* Progress bar hidden on mobile */}
            <div className="flex-1 h-1 bg-slate-700 rounded-full relative min-w-[40px] hidden sm:block">
              <div className="absolute left-0 top-0 h-full w-[40%] bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full" />
              <div className="absolute left-[40%] top-1/2 -translate-y-1/2 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full shadow" />
            </div>
            <div className="flex flex-col sm:flex-row items-center">
              <ArrowUp className="w-3 h-3 text-cyan-400 sm:hidden mb-0.5" />
              <span className="text-xs sm:text-xs font-bold text-white sm:hidden">+{data.tide}m</span>
            </div>
          </div>
        </div>

      </div>

      {/* Right Section: Metrics */}
      <div className="flex items-center gap-4 sm:gap-8 w-full sm:w-auto justify-between sm:justify-end border-t border-white/5 pt-2 sm:pt-0 sm:border-0">

        {/* Period */}
        <div className="flex flex-col items-center sm:items-end flex-1 sm:flex-none">
          <span className="text-sm sm:text-2xl font-bold text-white">{data.period}s</span>
          <span className="text-[9px] sm:text-[10px] text-slate-400 uppercase">Period</span>
        </div>

        {/* Power */}
        <div className="flex flex-col items-center sm:items-end flex-1 sm:flex-none">
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3 sm:w-4 sm:h-4 text-green-400" />
            <span className="text-sm sm:text-2xl font-bold text-white">{data.power}</span>
            <span className="text-[10px] sm:text-sm text-slate-400 mb-0 sm:mb-1">kW</span>
          </div>
          <span className="text-[9px] sm:text-[10px] text-slate-400 uppercase">Output</span>
        </div>

      </div>
    </GlassCard>
  );
}