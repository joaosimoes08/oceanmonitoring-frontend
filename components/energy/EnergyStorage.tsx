"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Battery, Zap, ArrowDown, ArrowUp } from "lucide-react";
import { useMemo } from "react";

interface EnergyStorageProps {
    totalInputPower?: number; // In Watts
    consumption?: number; // In Watts (Simulated load)
    capacity?: number; // mAh
}

export function EnergyStorage({
    totalInputPower = 2.0,
    consumption = 0.5,
    capacity = 2600
}: EnergyStorageProps) {

    const isCharging = totalInputPower > consumption;
    const netPower = Math.abs(totalInputPower - consumption);

    // Simulation of percentage based on a simple effective heuristic
    // In a real app this would be stateful or from backend
    const percentage = 78;

    return (
        <GlassCard className="p-6 flex flex-col items-center justify-between h-full bg-slate-900/50 border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="w-full flex justify-between items-start mb-2">
                <div>
                    <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">Li-Po Storage</h3>
                    <p className="text-[10px] text-slate-500">{capacity}mAh Capacity</p>
                </div>
                <div className={`px-2 py-1 rounded-full text-[10px] font-bold border ${isCharging ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                    {isCharging ? 'CHARGING' : 'DRAINING'}
                </div>
            </div>

            <div className="relative my-4 flex items-center justify-center gap-6">
                {/* Left: Percentage */}
                <span className="[writing-mode:vertical-rl] rotate-180 text-3xl font-bold text-white tracking-widest transform">
                    {percentage}%
                </span>

                {/* Center: Battery Icon */}
                <div className="relative">
                    <div className="w-32 h-48 border-4 border-slate-600 rounded-2xl p-2 relative flex flex-col justify-end bg-slate-800/30">
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-4 bg-slate-600 rounded-t-sm" />

                        {/* Fill */}
                        <div
                            className={`w-full rounded-md transition-all duration-1000 relative overflow-hidden ${isCharging ? 'bg-emerald-500' : 'bg-amber-500'}`}
                            style={{ height: `${percentage}%` }}
                        >
                            <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                        </div>
                    </div>

                    {/* Charging Indicator */}
                    {isCharging && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center pointer-events-none">
                            <Zap className="w-16 h-16 text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] animate-pulse" fill="currentColor" />
                        </div>
                    )}
                </div>

                {/* Right: Current Capacity */}
                <span className="[writing-mode:vertical-rl] rotate-180 text-xs text-slate-500 font-mono tracking-widest transform">
                    {(capacity * (percentage / 100)).toFixed(0)}mAh
                </span>
            </div>

            {/* Grid Stats */}
            <div className="w-full space-y-2">
                {/* Net Flow */}
                <div className="flex justify-between items-center p-2 rounded-lg bg-white/5 mx-2">
                    <span className="text-xs text-slate-400">Net Flow</span>
                    <div className={`flex items-center gap-1 font-mono font-bold ${isCharging ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isCharging ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                        {netPower.toFixed(2)} W
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 px-2">
                    <div className="flex justify-between">
                        <span>In:</span>
                        <span className="text-slate-300">{totalInputPower.toFixed(2)}W</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Load:</span>
                        <span className="text-slate-300">{consumption.toFixed(2)}W</span>
                    </div>
                </div>
            </div>
        </GlassCard>
    );
}
