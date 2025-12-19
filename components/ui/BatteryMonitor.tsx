"use client";

import { Battery, Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface BatteryMonitorProps {
    percentage?: number;
    wattage?: number;
    isCharging?: boolean;
}

export function BatteryMonitor({
    percentage = 85,
    wattage = 422.74,
    isCharging = true
}: BatteryMonitorProps) {
    const [pulseOpacity, setPulseOpacity] = useState(1);

    useEffect(() => {
        if (!isCharging) return;

        const interval = setInterval(() => {
            setPulseOpacity(prev => prev === 1 ? 0.5 : 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [isCharging]);

    return (
        <div className="absolute top-6 right-6 z-10">
            <div className="backdrop-blur-md bg-slate-900/40 border border-white/10 rounded-2xl p-4 shadow-2xl min-w-[200px]">
                {/* Battery Icon with Fill Level */}
                <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                        {/* Battery Outline */}
                        <div className="w-12 h-7 border-2 border-slate-400 rounded-md relative flex items-center p-0.5">
                            {/* Battery Terminal */}
                            <div className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-1.5 h-3 bg-slate-400 rounded-r-sm" />

                            {/* Battery Fill */}
                            <div
                                className="h-full rounded-sm transition-all duration-300 relative overflow-hidden"
                                style={{
                                    width: `${percentage}%`,
                                    backgroundColor: percentage > 20 ? '#10b981' : '#ef4444'
                                }}
                            >
                                {/* Shimmer effect */}
                                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                            </div>
                        </div>

                        {/* Charging Icon Overlay */}
                        {isCharging && (
                            <div
                                className="absolute -top-1 -right-1 bg-yellow-400 rounded-full p-0.5"
                                style={{ opacity: pulseOpacity, transition: 'opacity 0.5s ease-in-out' }}
                            >
                                <Zap className="w-3 h-3 text-slate-900 fill-slate-900" />
                            </div>
                        )}
                    </div>

                    <div className="flex-1">
                        <div className="text-2xl font-bold text-white">{percentage}%</div>
                        <div className="text-xs text-slate-400">
                            {isCharging ? 'Charging' : 'Discharging'}
                        </div>
                    </div>
                </div>

                {/* Wattage Display */}
                <div className="mt-3 pt-3 border-t border-white/10">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 uppercase tracking-wider">Power</span>
                        <div className="flex items-center gap-1">
                            <span className={`text-lg font-bold ${isCharging ? 'text-emerald-400' : 'text-orange-400'}`}>
                                {isCharging ? '+' : '-'}{wattage.toFixed(2)}
                            </span>
                            <span className="text-xs text-slate-500">kW/h</span>
                        </div>
                    </div>
                </div>

                {/* Status indicator */}
                <div className="mt-2 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isCharging ? 'bg-emerald-400' : 'bg-orange-400'} animate-pulse`} />
                    <span className="text-xs text-slate-400">
                        {isCharging ? 'Grid Harvesting' : 'Grid Consuming'}
                    </span>
                </div>
            </div>
        </div>
    );
}
