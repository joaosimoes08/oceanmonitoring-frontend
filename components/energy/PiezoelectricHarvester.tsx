"use client";

import { GlassCard } from "@/components/ui/glass-card";

interface PiezoelectricHarvesterProps {
    voltage?: number;
}

export function PiezoelectricHarvester({
    voltage = 3300
}: PiezoelectricHarvesterProps) {
    const isVolts = voltage >= 1000;
    const displayValue = isVolts ? (voltage / 1000).toFixed(1) : Math.round(voltage).toString();
    const displayUnit = isVolts ? 'V' : 'mV';
    return (
        <GlassCard className="p-6 relative overflow-hidden flex flex-col items-center justify-between h-full bg-slate-900/50">
            <div className="absolute top-0 right-0 p-4 opacity-50">
                <span className="text-xs font-mono text-purple-400">PZT-DISC</span>
            </div>

            <div className="text-center mb-4 z-10 w-full">
                <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">Piezoelectric</h3>
                <p className="text-[10px] text-slate-500">Impact Strain</p>
            </div>

            {/* Animation Container */}
            <div className="relative w-24 h-40 my-4 flex items-center justify-center">
                {/* Top PZT Round Sheet */}
                <div className="absolute top-0 w-20 h-4 rounded-full border border-purple-400 bg-purple-600/40 z-20 animate-flash-top" />

                {/* Bottom PZT Round Sheet */}
                <div className="absolute bottom-0 w-20 h-4 rounded-full border border-purple-400 bg-purple-600/40 z-20 animate-flash-bottom" />

                {/* Coil Outline (faint to show it's the same device) */}
                <div className="absolute inset-0 flex flex-col justify-between items-center z-10 opacity-20 py-5 pointer-events-none">
                    {[...Array(5)].map((_, i) => (
                        <div
                            key={i}
                            className="w-16 h-2 rounded-full border border-slate-400 bg-transparent"
                        />
                    ))}
                </div>

                {/* Guide Rail / Shaft */}
                <div className="absolute top-2 bottom-2 w-1 bg-slate-700/50 rounded-full z-0" />

                {/* Moving Magnet */}
                <div className="w-16 h-16 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full border border-slate-200 z-10 animate-bounce-custom shadow-[inset_-4px_-4px_10px_rgba(0,0,0,0.2),0_4px_10px_rgba(0,0,0,0.5)]" />
            </div>

            {/* KPIs */}
            <div className="flex justify-center items-center w-full mt-2">
                <div className="bg-slate-800/50 rounded-lg p-3 px-8 text-center border border-white/5 max-w-[200px] w-full">
                    <div className="text-[10px] text-slate-400 uppercase">Output</div>
                    <div className="text-xl font-bold text-purple-400 glow-text">{displayValue}<span className="text-sm ml-1">{displayUnit}</span></div>
                </div>
            </div>

            <style jsx>{`
        @keyframes bounce-custom {
          0%, 100% { transform: translateY(-50%); }
          50% { transform: translateY(50%); }
        }
        .animate-bounce-custom {
          animation: bounce-custom 2s ease-in-out infinite;
        }
        @keyframes flash-top {
          0%, 10%, 90%, 100% { background-color: rgba(168,85,247,0.8); box-shadow: 0 0 15px 2px rgba(168,85,247,0.9); }
          30%, 70% { background-color: rgba(168,85,247,0.2); box-shadow: 0 0 5px 0px rgba(168,85,247,0.3); }
        }
        .animate-flash-top {
          animation: flash-top 2s ease-in-out infinite;
        }
        @keyframes flash-bottom {
          40%, 60% { background-color: rgba(168,85,247,0.8); box-shadow: 0 0 15px 2px rgba(168,85,247,0.9); }
          0%, 20%, 80%, 100% { background-color: rgba(168,85,247,0.2); box-shadow: 0 0 5px 0px rgba(168,85,247,0.3); }
        }
        .animate-flash-bottom {
          animation: flash-bottom 2s ease-in-out infinite;
        }
      `}</style>
        </GlassCard>
    );
}
