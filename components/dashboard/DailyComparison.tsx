import { GlassCard } from "@/components/ui/glass-card";

interface DailyComparisonProps {
    todayVolts: number;
    yesterdayVolts: number;
}

export function DailyComparison({ todayVolts, yesterdayVolts }: DailyComparisonProps) {
    const difference = todayVolts - yesterdayVolts;
    const percentChange = yesterdayVolts !== 0 
        ? Math.round((difference / yesterdayVolts) * 100) 
        : (todayVolts > 0 ? 100 : 0);

    const isPositive = difference >= 0;

    // Calculate relative widths for bars (max 90% for the larger one)
    const maxVal = Math.max(todayVolts, yesterdayVolts, 1);
    const todayWidth = Math.max(10, (todayVolts / maxVal) * 90);
    const yesterdayWidth = Math.max(10, (yesterdayVolts / maxVal) * 90);

    return (
        <GlassCard className="flex flex-col gap-1 p-2 max-w-full">
            <div className="flex flex-col gap-0.5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase">Daily Production</h3>
                <p className="text-[9px] text-slate-500">
                    Energy production is{" "}
                    <span className={`${isPositive ? 'text-emerald-400' : 'text-rose-400'} font-bold`}>
                        {isPositive ? '+' : ''}{percentChange}%
                    </span>{" "}
                    vs yesterday
                </p>
            </div>

            <div className="flex flex-col gap-1 mt-0.5">
                {/* Today */}
                <div className="flex items-center gap-2">
                    <div className="w-12 text-[9px] text-slate-400">Today</div>
                    <div className="flex-1 h-4 bg-slate-800/50 rounded overflow-hidden relative">
                        <div 
                            className="absolute top-0 left-0 h-full bg-emerald-500/80 rounded transition-all duration-500" 
                            style={{ width: `${todayWidth}%` }}
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-white font-bold z-10">
                            {todayVolts.toFixed(2)} V
                        </span>
                    </div>
                </div>

                {/* Yesterday */}
                <div className="flex items-center gap-2">
                    <div className="w-12 text-[9px] text-slate-400">Yesterday</div>
                    <div className="flex-1 h-4 bg-slate-800/50 rounded overflow-hidden relative">
                        <div 
                            className="absolute top-0 left-0 h-full bg-indigo-500/80 rounded transition-all duration-500" 
                            style={{ width: `${yesterdayWidth}%` }}
                        />
                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] text-white font-bold z-10">
                            {yesterdayVolts.toFixed(2)} V
                        </span>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
}

