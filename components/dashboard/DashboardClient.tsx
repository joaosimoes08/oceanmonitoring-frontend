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

import { EnergyReading } from "@/app/actions/getEnergyReadings";

interface DashboardClientProps {
    buoys: any[];
    unitWindSpeeds?: Record<string, number>;
    unitTideData?: Record<string, any>;
    energyReadings: EnergyReading[];
}

export function DashboardClient({ buoys, unitWindSpeeds = {}, unitTideData = {}, energyReadings }: DashboardClientProps) {
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);

    const nextUnit = () => {
        setCurrentUnitIndex((prev) => (prev + 1) % buoys.length);
    };

    const prevUnit = () => {
        setCurrentUnitIndex((prev) => (prev - 1 + buoys.length) % buoys.length);
    };

    const currentBuoy = buoys[currentUnitIndex] || { id: "unit-01", name: "Unit 01" };
    const currentUnitName = currentBuoy.name;
    const currentWindSpeed = unitWindSpeeds[currentUnitName] || 0;

    // Helper to generate consistent data based on unit name, mixed with real data if available
    const getUnitMetrics = (buoy: any) => {
        const buoyName = buoy.name || buoy.id;
        const seed = buoyName.split("").reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);

        let tideValue = (1 + (seed % 5) / 10).toFixed(1);
        let chartData: any[] = [];

        // Real Power Calculation: Sum all readings for this buoy (millivolts) and convert to Volts
        const unitReadings = energyReadings.filter(r => r.buoyId === buoy.id);
        const totalMillivolts = unitReadings.reduce((sum, r) => 
            sum + (r.electromagneticPower || 0) + (r.piezoelectricPower || 0), 0
        );
        const productionVolts = parseFloat((totalMillivolts / 1000).toFixed(2));

        // Use real tide data if available
        const tideData = unitTideData[buoyName];
        if (tideData && tideData.time && tideData.sea_level_height_msl) {
            // Find current hour index
            const now = new Date();
            const currentHourStr = now.toISOString().slice(0, 13); // "YYYY-MM-DDTHH"

            // Find index matching current hour (approximate string match)
            const currentIndex = tideData.time.findIndex((t: string) => t.startsWith(currentHourStr));

            if (currentIndex !== -1 && tideData.sea_level_height_msl[currentIndex] !== null) {
                tideValue = tideData.sea_level_height_msl[currentIndex].toFixed(2);
            } else {
                tideValue = "NaN";
            }

            // Format chart data (every 4 hours)
            const todayStr = now.toISOString().slice(0, 10);
            tideData.time.forEach((timeStr: string, index: number) => {
                if (timeStr.startsWith(todayStr)) {
                    const hour = parseInt(timeStr.slice(11, 13), 10);
                    if (hour % 4 === 0) { // 00:00, 04:00, ...
                        chartData.push({
                            time: timeStr.slice(11, 16), // "HH:MM"
                            height: parseFloat((1.5 + (seed % 31) / 10 + Math.random() * 0.5).toFixed(1)), // Mock wave height variation
                            tide: tideData.sea_level_height_msl[index]
                        });
                    }
                }
            });
        }

        // Fallback chart data if real data missing or empty
        if (chartData.length === 0) {
            chartData = [
                { time: '00:00', height: 1.2, tide: 0.5 },
                { time: '04:00', height: 2.1, tide: 0.8 },
                { time: '08:00', height: 1.5, tide: 1.2 },
                { time: '12:00', height: 1.8, tide: 0.9 },
                { time: '16:00', height: 2.5, tide: 1.5 },
                { time: '20:00', height: 1.4, tide: 1.0 },
                { time: '24:00', height: 1.9, tide: 0.7 },
            ];
        }

        return {
            height: (1.5 + (seed % 31) / 10).toFixed(1),
            tide: tideValue,
            period: 8 + (seed % 4),
            power: productionVolts, // Now in Volts
            chartData: chartData
        };
    };

    // Generate data based on the selected unit
    const currentData = useMemo(() => {
        return getUnitMetrics(currentBuoy);
    }, [currentBuoy, unitTideData, energyReadings]);

    // Total Power display in the top right will now reflect the CURRENT UNIT'S total production in Volts
    const voltsProduction = currentData.power;


    const dailyVolts = useMemo(() => {
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().slice(0, 10);

        const currentReadings = energyReadings.filter(r => r.buoyId === currentBuoy.id);

        const calculateForDate = (dateStr: string) => {
            const readings = currentReadings.filter(r => r.recordedAt.startsWith(dateStr));
            const mV = readings.reduce((sum, r) => sum + (r.electromagneticPower || 0) + (r.piezoelectricPower || 0), 0);
            return parseFloat((mV / 1000).toFixed(2));
        };

        return {
            today: calculateForDate(todayStr),
            yesterday: calculateForDate(yesterdayStr)
        };
    }, [currentBuoy, energyReadings]);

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
                            <span className="text-sm font-bold text-white">{voltsProduction} V</span>
                            <span className="text-[10px] text-slate-500 uppercase">Unit Production</span>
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
                            <WaveChart data={currentData.chartData} />
                        </div>
                    </div>

                    {/* Bottom Widgets */}
                    <div className="flex-none flex flex-col gap-3">
                        <DailyComparison 
                            todayVolts={dailyVolts.today} 
                            yesterdayVolts={dailyVolts.yesterday} 
                        />
                        <SeaState windSpeed={currentWindSpeed} />
                    </div>


                </aside>

                {/* RIGHT STAGE (3D Scene): Fills 2 columns */}
                <main className="lg:col-span-2 relative glass-regular rounded-2xl overflow-hidden flex flex-col">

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
