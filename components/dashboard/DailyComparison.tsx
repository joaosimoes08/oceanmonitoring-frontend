import { GlassCard } from "@/components/ui/glass-card";

interface DailyComparisonProps {
    data?: {
        power: number;
    };
}

export function DailyComparison({ data = { power: 450 } }: DailyComparisonProps) {
    // Simulate daily energy based on current power output
    // This is just a simulation: assume average power * 24h * efficiency factor
    const todayEnergy = Math.round(data.power * 24 * 0.6);
    const yesterdayEnergy = Math.round(todayEnergy * 0.85); // Simulate yesterday being lower

    const difference = todayEnergy - yesterdayEnergy;
    const percentChange = Math.round((difference / yesterdayEnergy) * 100);

    return (
        <GlassCard className="flex flex-col gap-1 p-2 max-w-full">
            <div className="flex flex-col gap-0.5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase">Daily Production</h3>
                <p className="text-[9px] text-slate-500">
                    Energy production is <span className="text-emerald-400 font-bold">+{percentChange}%</span> vs yesterday
                </p>
            </div>

            <div className="flex flex-col gap-1 mt-0.5">
                {/* Today */}
                <div className="flex items-center gap-2">
                    <div className="w-12 text-[9px] text-slate-400">Today</div>
                    <div className="flex-1 h-4 bg-slate-800/50 rounded overflow-hidden relative">
                        <div className="absolute top-0 left-0 h-full bg-emerald-500/80 w-[85%] rounded" />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-white font-bold z-10">{todayEnergy} kWh</span>
                    </div>
                </div>

                {/* Yesterday */}
                <div className="flex items-center gap-2">
                    <div className="w-12 text-[9px] text-slate-400">Yesterday</div>
                    <div className="flex-1 h-4 bg-slate-800/50 rounded overflow-hidden relative">
                        <div className="absolute top-0 left-0 h-full bg-indigo-500/80 w-[65%] rounded" />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-white font-bold z-10">{yesterdayEnergy} kWh</span>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
}
