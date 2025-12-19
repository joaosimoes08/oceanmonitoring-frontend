"use client";

import { useState, useEffect } from "react";
import { Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ElectromagneticHarvester } from "@/components/energy/ElectromagneticHarvester";
import { PiezoelectricHarvester } from "@/components/energy/PiezoelectricHarvester";
import { EnergyStorage } from "@/components/energy/EnergyStorage";
import { CombinedEnergyGraph } from "@/components/energy/CombinedEnergyGraph";
import { GlassCard } from "@/components/ui/glass-card";
import Link from "next/link";

interface EnergyDashboardProps {
    units: string[];
}

export function EnergyDashboard({ units }: EnergyDashboardProps) {
    const router = useRouter();
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);

    const nextUnit = () => setCurrentUnitIndex((prev) => (prev + 1) % units.length);
    const prevUnit = () => setCurrentUnitIndex((prev) => (prev - 1 + units.length) % units.length);

    // State for simulated live data
    const [electroPower, setElectroPower] = useState(1.25);
    const [piezoPower, setPiezoPower] = useState(0.85);

    // Simulate live data fluctuations
    useEffect(() => {
        const interval = setInterval(() => {
            setElectroPower(1.2 + Math.random() * 0.4); // 1.2 - 1.6
            setPiezoPower(0.7 + Math.random() * 0.3);   // 0.7 - 1.0
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const currentUnitName = units[currentUnitIndex] || "Unit 01";

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
            {/* Background Ambience */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-cyan-900/10 blur-[120px] rounded-full point-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-900/10 blur-[100px] rounded-full point-events-none" />

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-10">
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-wide">Hybrid Harvesting System</h1>
                    <span className="text-sm text-slate-400">Live monitoring of electromagnetic and piezoelectric generators.</span>
                </div>

                {/* Unit Picker */}
                <GlassCard className="rounded-full flex items-center p-1 gap-1 bg-slate-900/80 w-fit">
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

            {/* Main Content Grid */}
            <div className="flex flex-col gap-6 z-10 flex-1">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:h-[400px] h-auto text-center">
                    {/* Left: Electromagnet */}
                    <Link
                        href={`/energy-electromagnetic?unit=${encodeURIComponent(currentUnitName)}`}
                        className="block h-full transition-transform hover:scale-[1.02] active:scale-95"
                    >
                        <ElectromagneticHarvester power={electroPower} />
                    </Link>

                    {/* Middle: Battery Storage */}
                    <EnergyStorage
                        totalInputPower={electroPower + piezoPower}
                        consumption={1.8}
                    />

                    {/* Right: Piezoelectric */}
                    <Link
                        href={`/energy-piezoelectric?unit=${encodeURIComponent(currentUnitName)}`}
                        className="block h-full transition-transform hover:scale-[1.02] active:scale-95"
                    >
                        <PiezoelectricHarvester power={piezoPower} />
                    </Link>
                </div>

                {/* Bottom Row: Graph */}
                <div className="flex-1 min-h-[300px]">
                    <CombinedEnergyGraph />
                </div>

            </div>
        </div>
    );
}
