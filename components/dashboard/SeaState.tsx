import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

const seaStates = [
    { level: 0, description: "Calm", range: "< 1", color: "bg-emerald-500" },
    { level: 1, description: "Light air", range: "2-5", color: "bg-emerald-400" },
    { level: 2, description: "Light breeze", range: "6-11", color: "bg-teal-400" },
    { level: 3, description: "Gentle breeze", range: "12-19", color: "bg-cyan-400" },
    { level: 4, description: "Moderate breeze", range: "20-28", color: "bg-blue-400" },
];

interface SeaStateProps {
    windSpeed?: number;
}

export function SeaState({ windSpeed = 0 }: SeaStateProps) {
    // Determine level based on wind speed (km/h)
    // < 1    -> 0 (Calm)
    // 2-5    -> 1 (Light air)
    // 6-11   -> 2 (Light breeze)
    // 12-19  -> 3 (Gentle breeze)
    // 20-28+ -> 4 (Moderate breeze)

    let currentLevel = 0;
    if (windSpeed < 1) currentLevel = 0;
    else if (windSpeed <= 5) currentLevel = 1;
    else if (windSpeed <= 11) currentLevel = 2;
    else if (windSpeed <= 19) currentLevel = 3;
    else currentLevel = 4;

    return (
        <GlassCard className="flex flex-col gap-0.5 p-2 max-w-full">
            <div className="flex justify-between items-center mb-0.5">
                <h3 className="text-[9px] font-bold text-slate-400 uppercase">Sea State & Tide Scale</h3>
            </div>

            <div className="flex flex-col gap-0">
                <div className="grid grid-cols-[16px_1fr_30px] gap-1 text-[8px] text-slate-500 uppercase font-bold mb-0.5 px-1">
                    <span>Bft</span>
                    <span>Description</span>
                    <span className="text-right">km/h</span>
                </div>

                {seaStates.map((state) => {
                    const isActive = state.level === currentLevel;
                    return (
                        <div
                            key={state.level}
                            className={cn(
                                "grid grid-cols-[16px_1fr_30px] gap-1 items-center px-1 py-0 rounded transition-all h-3.5",
                                isActive ? "bg-white/10" : "opacity-60"
                            )}
                        >
                            <div className="flex items-center justify-center">
                                <div className={cn("w-1 h-1 rounded-full", state.color, isActive && "shadow-[0_0_6px_currentColor]")} />
                            </div>
                            <span className={cn("text-[9px] truncate", isActive ? "text-white font-bold" : "text-slate-400")}>
                                {state.description}
                            </span>
                            <span className="text-[9px] text-slate-500 text-right">{state.range}</span>
                        </div>
                    )
                })}
            </div>
        </GlassCard>
    );
}
