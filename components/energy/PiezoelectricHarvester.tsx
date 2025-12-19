"use client";

import { GlassCard } from "@/components/ui/glass-card";

interface PiezoelectricHarvesterProps {
    power?: number;
    voltage?: number;
}

export function PiezoelectricHarvester({
    power = 0.85,
    voltage = 3.3
}: PiezoelectricHarvesterProps) {
    return (
        <GlassCard className="p-6 relative overflow-hidden flex flex-col items-center justify-between h-full bg-slate-900/50">
            <div className="absolute top-0 right-0 p-4 opacity-50">
                <span className="text-xs font-mono text-purple-400">PZT-SHEET</span>
            </div>

            <div className="text-center mb-4 z-10 w-full">
                <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">Piezoelectric</h3>
                <p className="text-[10px] text-slate-500">Vibration Strain</p>
            </div>

            {/* Animation Container */}
            <div className="relative w-32 h-40 my-4 flex items-center justify-center perspective-500">
                {/* Base */}
                <div className="absolute bottom-4 w-28 h-2 bg-slate-700 rounded-full" />
                <div className="absolute top-4 w-28 h-2 bg-slate-700 rounded-full" />

                {/* Deforming Sheet */}
                <div className="w-20 h-28 bg-gradient-to-br from-purple-500/80 to-purple-600/80 border border-purple-400/50 rounded-md animate-bend flex items-center justify-center relative shadow-[0_0_15px_rgba(168,85,247,0.4)]">
                    <div className="absolute inset-x-0 top-1/2 h-[1px] bg-white/20" />
                    <div className="absolute inset-x-0 top-1/4 h-[1px] bg-white/10" />
                    <div className="absolute inset-x-0 bottom-1/4 h-[1px] bg-white/10" />
                </div>

                {/* Sparks */}
                <div className="absolute top-1/2 right-4 w-2 h-2 bg-yellow-400 rounded-full blur-[2px] animate-ping opacity-75" style={{ animationDuration: '1.5s' }} />
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-2 w-full mt-2">
                <div className="bg-slate-800/50 rounded-lg p-2 text-center border border-white/5">
                    <div className="text-[10px] text-slate-400 uppercase">Output</div>
                    <div className="text-lg font-bold text-purple-400 glow-text">{voltage.toFixed(2)}<span className="text-xs ml-0.5">V</span></div>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-2 text-center border border-white/5">
                    <div className="text-[10px] text-slate-400 uppercase">Power</div>
                    <div className="text-lg font-bold text-yellow-400 glow-text">{power.toFixed(2)}<span className="text-xs ml-0.5">W</span></div>
                </div>
            </div>

            <style jsx>{`
        @keyframes bend {
          0%, 100% { transform: scaleY(1) skewX(0deg); }
          25% { transform: scaleY(0.95) skewX(-5deg); }
          75% { transform: scaleY(0.95) skewX(5deg); }
        }
        .animate-bend {
          animation: bend 0.8s ease-in-out infinite;
        }
        .perspective-500 {
            perspective: 500px;
        }
      `}</style>
        </GlassCard>
    );
}
