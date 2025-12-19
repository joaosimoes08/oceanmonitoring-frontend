"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { OceanScene } from "@/components/3d/OceanScene";
import { Clock } from "lucide-react";

interface WaveSimulationProps {
    waveHeight: number;
    selectedTime: string;
    onTimeChange: (time: string) => void;
}

export function WaveSimulation({ waveHeight, selectedTime, onTimeChange }: WaveSimulationProps) {
    // Convert time string "HH:MM" to minutes for slider if needed, or just use a simple time input

    return (
        <GlassCard className="h-full flex flex-col relative overflow-hidden p-0">
            {/* Header / Controls Overlay */}
            <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start pointer-events-none">
                <div className="bg-slate-900/80 backdrop-blur-md p-3 rounded-xl border border-white/10 pointer-events-auto">
                    <h3 className="text-sm font-bold text-white mb-1">3D Simulation</h3>
                    <div className="flex items-center gap-2 text-xs text-cyan-400">
                        <span className="font-mono">{selectedTime}</span>
                        <span className="text-slate-400">|</span>
                        <span>{waveHeight.toFixed(2)}m Swell</span>
                    </div>
                </div>

                <div className="bg-slate-900/80 backdrop-blur-md p-2 rounded-xl border border-white/10 pointer-events-auto flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <input
                        type="time"
                        value={selectedTime}
                        onChange={(e) => onTimeChange(e.target.value)}
                        className="bg-transparent text-white text-sm font-mono focus:outline-none"
                    />
                </div>
            </div>

            {/* 3D Scene */}
            <div className="flex-1 w-full h-full min-h-[300px]">
                <OceanScene waveHeight={waveHeight} />
            </div>
        </GlassCard>
    );
}
