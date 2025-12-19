import { GlassCard } from "@/components/ui/glass-card";

interface CurrentConditionsProps {
  data?: {
    height: string;
    tide: string;
    period: number;
  };
}

export function CurrentConditions({
  data = { height: "2.5", tide: "1.2", period: 10 }
}: CurrentConditionsProps) {
  return (
    <GlassCard className="flex flex-col gap-1 p-2 max-w-full">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase">Current Wave & Tide Conditions</h3>

      <div className="grid grid-cols-3 gap-1">
        {/* Wave Height */}
        <div className="flex flex-col">
          <span className="text-[9px] text-slate-500 uppercase mb-0.5">Wave Height</span>
          <span className="text-xl font-bold text-white">{data.height}m</span>
        </div>

        {/* Tide Level */}
        <div className="flex flex-col border-l border-white/5 pl-2">
          <span className="text-[9px] text-slate-500 uppercase mb-0.5">Tide Level</span>
          <span className="text-xl font-bold text-white">+{data.tide}m</span>
        </div>

        {/* Period */}
        <div className="flex flex-col border-l border-white/5 pl-2">
          <span className="text-[9px] text-slate-500 uppercase mb-0.5">Period</span>
          <span className="text-xl font-bold text-white">{data.period}s</span>
        </div>
      </div>
    </GlassCard>
  );
}