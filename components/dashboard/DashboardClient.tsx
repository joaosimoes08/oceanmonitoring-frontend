"use client";

import { useState, useMemo } from "react";
import { CurrentConditions } from "@/components/dashboard/CurrentConditions";
import { WaveChart } from "@/components/dashboard/WaveChart";
import { EnergyBar } from "@/components/dashboard/EnergyBar";
import { OceanScene } from "@/components/3d/OceanScene";
import { DailyComparison } from "@/components/dashboard/DailyComparison";
import { SeaState } from "@/components/dashboard/SeaState";
import { GlassCard } from "@/components/ui/glass-card";
import { ChevronRight, ChevronLeft, Zap } from "lucide-react";

interface DashboardClientProps {
    units: string[];
    unitWindSpeeds?: Record<string, number>;
}

// Helper to generate consistent data based on unit name
const generateUnitData = (unitName: string) => {
    const seed = unitName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return {
        // Wider range for demo purposes (1.5m to 4.5m)
        height: (1.5 + (seed % 31) / 10).toFixed(1),
        tide: (1 + (seed % 5) / 10).toFixed(1),
        period: 8 + (seed % 4),
        power: 400 + (seed % 100)
    };
};

export function DashboardClient({ units, unitWindSpeeds = {} }: DashboardClientProps) {
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);

    const nextUnit = () => {
        setCurrentUnitIndex((prev) => (prev + 1) % units.length);
    };

    const prevUnit = () => {
        setCurrentUnitIndex((prev) => (prev - 1 + units.length) % units.length);
    };

    const currentUnitName = units[currentUnitIndex] || "Unit 01";
    const currentWindSpeed = unitWindSpeeds[currentUnitName] || 0;

    // Generate data based on the selected unit
    const currentData = useMemo(() => {
        return generateUnitData(currentUnitName);
    }, [currentUnitName]);

    // Calculate total power from all units
    const totalPower = useMemo(() => {
        return units.reduce((sum, unit) => {
            const data = generateUnitData(unit);
            return sum + data.power;
        }, 0);
    }, [units]);

    return (
        // ROOT CONTAINER: Normal flow, respects layout padding
        <div className="flex flex-col gap-4 w-full max-w-[1600px] mx-auto">

            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Wave Energy Monitoring</h1>
                        <p className="text-slate-400 text-sm">Real-time ocean conditions and fleet performance metrics.</p>
                    </div>
                </div>

                {/* Top Right Stats */}
                <div className="flex items-center gap-4">
                    <div className="bg-slate-900 border border-white/10 rounded-lg p-2 flex items-center gap-3">
                        <div className="p-1.5 bg-blue-500/20 rounded">
                            <Zap className="w-4 h-4 text-blue-400" />
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-bold text-white">{totalPower} kW</span>
                            <span className="text-[10px] text-slate-500 uppercase">Total Production</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:h-[calc(100vh-140px)] h-auto min-h-[600px]">

                {/* LEFT SIDEBAR (Widgets): Fills 1 column */}
                <aside className="flex flex-col gap-3 h-full overflow-hidden">

                    {/* Top Widget */}
                    <div className="flex-none">
                        <CurrentConditions data={currentData} />
                    </div>

                    {/* Flexible Chart: Reduced height impact */}
                    <div className="flex-1 min-h-[200px] relative">
                        <div className="absolute inset-0">
                            <WaveChart />
                        </div>
                    </div>

                    {/* Bottom Widgets */}
                    <div className="flex-none flex flex-col gap-3">
                        <DailyComparison data={currentData} />
                        <SeaState windSpeed={currentWindSpeed} />
                    </div>

                </aside>

                {/* RIGHT STAGE (3D Scene): Fills 2 columns */}
                <main className="lg:col-span-2 relative bg-slate-950 rounded-2xl overflow-hidden border border-white/5 flex flex-col">

                    {/* 3D Scene Layer - Relative on mobile (stacks), Absolute on Desktop (background) */}
                    <div className="relative h-[350px] w-full lg:absolute lg:inset-0 lg:h-full bg-slate-900">
                        <OceanScene className="opacity-80" waveHeight={parseFloat(currentData.height)} />
                    </div>

                    {/* Overlay: Unit Picker - Absolute top-right */}
                    <div className="absolute top-6 right-6 z-10">
                        <GlassCard className="rounded-full flex items-center p-1 gap-1">
                            <button
                                onClick={prevUnit}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            <div className="px-4 min-w-[100px] text-center">
                                <span className="text-xs font-bold text-white uppercase tracking-wider">
                                    {currentUnitName}
                                </span>
                            </div>

                            <button
                                onClick={nextUnit}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </GlassCard>
                    </div>

                    {/* Energy Bar - Stacks on mobile, Overlay at bottom on Desktop */}
                    <div className="relative w-full px-4 py-4 lg:mt-auto lg:mb-6 lg:mx-auto lg:max-w-2xl lg:px-6 z-20">
                        <div className="h-24">
                            <EnergyBar unitName={currentUnitName} data={currentData} />
                        </div>
                    </div>

                </main>

            </div>
        </div>
    );
}
