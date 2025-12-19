"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { Zap } from "lucide-react";

interface ElectromagneticHarvesterProps {
    power?: number;
    voltage?: number;
}

export function ElectromagneticHarvester({
    power = 1.25,
    voltage = 4.2
}: ElectromagneticHarvesterProps) {
    return (
        <GlassCard className="p-6 relative overflow-hidden flex flex-col items-center justify-between h-full bg-slate-900/50">
            <div className="absolute top-0 right-0 p-4 opacity-50">
                <span className="text-xs font-mono text-cyan-400">EM-COIL</span>
            </div>

            <div className="text-center mb-4 z-10 w-full">
                <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">Electromagnetic</h3>
                <p className="text-[10px] text-slate-500">Flux Induction</p>
            </div>

            {/* Animation Container */}
            <div className="relative w-24 h-40 my-4 flex items-center justify-center">
                {/* Coil Wrapper */}
                <div className="absolute inset-0 flex flex-col justify-between items-center z-10">
                    {/* Coil Rings */}
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="w-20 h-3 rounded-full border-2 border-amber-600/60 bg-transparent shadow-[0_0_10px_rgba(217,119,6,0.3)]"
                        />
                    ))}
                </div>

                {/* Wire Connections */}
                <div className="absolute -right-2 top-4 bottom-4 w-1 bg-amber-700/50 rounded-full" />
                <div className="absolute -left-2 top-4 bottom-4 w-1 bg-amber-700/50 rounded-full" />

                {/* Moving Magnet */}
                <div className="w-12 h-16 bg-gradient-to-b from-slate-300 to-slate-400 rounded-md border border-slate-200 z-0 animate-bounce-custom shadow-lg flex flex-col overflow-hidden">
                    <div className="h-1/2 bg-red-500/80 w-full flex items-center justify-center text-[8px] font-bold text-white/50">N</div>
                    <div className="h-1/2 bg-blue-500/80 w-full flex items-center justify-center text-[8px] font-bold text-white/50">S</div>
                </div>

                {/* Energy Particles */}
                <div className="absolute inset-0 z-20 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-cyan-500/10 rounded-full blur-xl animate-pulse" />
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-2 w-full mt-2">
                <div className="bg-slate-800/50 rounded-lg p-2 text-center border border-white/5">
                    <div className="text-[10px] text-slate-400 uppercase">Output</div>
                    <div className="text-lg font-bold text-cyan-400 glow-text">{voltage.toFixed(2)}<span className="text-xs ml-0.5">V</span></div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-2 text-center border border-white/5">
                    <div className="text-[10px] text-slate-400 uppercase">Power</div>
                    <div className="text-lg font-bold text-amber-400 glow-text">{power.toFixed(2)}<span className="text-xs ml-0.5">W</span></div>
                </div>
            </div>

            <style jsx>{`
        @keyframes bounce-custom {
          0%, 100% { transform: translateY(-30%); }
          50% { transform: translateY(30%); }
        }
        .animate-bounce-custom {
          animation: bounce-custom 2s ease-in-out infinite;
        }
      `}</style>
        </GlassCard>
    );
}
