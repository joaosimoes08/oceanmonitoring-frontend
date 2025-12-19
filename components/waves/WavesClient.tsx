"use client";

import { useState, useMemo } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { WaveForecastChart } from "@/components/waves/WaveForecastChart";
import { WaveFrequencyChart } from "@/components/waves/WaveFrequencyChart";
import { WaveSimulation } from "@/components/waves/WaveSimulation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface WavesClientProps {
    units: string[];
}

// Helper to get next 7 days
const getNext7Days = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dates.push(date);
    }
    return dates;
};

// Simple seeded random number generator
const seededRandom = (seed: number) => {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
};

// Helper to generate 24h data based on unit and date
const generateDailyData = (unitName: string, dateStr: string) => {
    // Create a base seed from unit name AND date string
    let seed = unitName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) +
        dateStr.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

    const data = [];
    for (let i = 0; i < 24; i++) {
        const time = `${i.toString().padStart(2, '0')}:00`;

        // Use seeded random values
        // We increment seed for each usage to get different "random" numbers
        const random1 = seededRandom(seed + i * 100);
        const random2 = seededRandom(seed + i * 100 + 1);
        const random3 = seededRandom(seed + i * 100 + 2);
        const random4 = seededRandom(seed + i * 100 + 3);

        // Create a wave pattern with some randomness based on seed
        const baseHeight = 2 + Math.sin((i + seed) / 3) * 1;
        const height = Math.max(0.5, baseHeight + (random1 * 0.5));

        // Calculate energy based on height (simplified physics)
        const pzt = height * 150 + (random2 * 20);
        const em = height * 180 + (random3 * 30);

        // Measured: Add some noise to the "forecast" height
        const measured = Math.max(0, height + (random4 * 0.4 - 0.2));

        // Eligible: A slightly different, "idealized" curve
        const eligible = Math.max(0, height * 0.9 + Math.sin(i / 4) * 0.1);

        data.push({
            time,
            height: parseFloat(height.toFixed(2)),
            measured: parseFloat(measured.toFixed(2)),
            eligible: parseFloat(eligible.toFixed(2)),
            pzt: parseFloat(pzt.toFixed(1)),
            em: parseFloat(em.toFixed(1))
        });
    }
    return data;
};

export function WavesClient({ units }: WavesClientProps) {
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);
    const [selectedTime, setSelectedTime] = useState("12:00");
    const [selectedDate, setSelectedDate] = useState(new Date());

    const nextDays = useMemo(() => getNext7Days(), []);

    const nextUnit = () => setCurrentUnitIndex((prev) => (prev + 1) % units.length);
    const prevUnit = () => setCurrentUnitIndex((prev) => (prev - 1 + units.length) % units.length);

    const currentUnitName = units[currentUnitIndex] || "Unit 01";

    const dailyData = useMemo(() => {
        return generateDailyData(currentUnitName, selectedDate.toDateString());
    }, [currentUnitName, selectedDate]);

    // Get current wave height based on selected time
    const currentWaveHeight = useMemo(() => {
        const hour = parseInt(selectedTime.split(':')[0]);
        const dataPoint = dailyData.find(d => parseInt(d.time.split(':')[0]) === hour);
        return dataPoint ? dataPoint.height : 2.0;
    }, [selectedTime, dailyData]);

    return (
        <div className="flex flex-col gap-4 w-full max-w-[1600px] mx-auto h-[calc(100vh-100px)] min-h-[800px] overflow-x-hidden">

            {/* HEADER & CONTROLS */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center py-2 px-4 gap-4 mb-2">
                <div className="flex items-center gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Wave Analysis</h1>
                        <p className="text-slate-400 text-sm">Forecasts, frequency analysis, and 3D simulation.</p>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                    {/* Unit Picker */}
                    <GlassCard className="rounded-full flex items-center p-1 gap-1 bg-slate-900/80 w-full md:w-auto justify-between md:justify-start">
                        <button
                            onClick={prevUnit}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="px-4 min-w-[120px] text-center">
                            <span className="text-sm font-bold text-white uppercase tracking-wider">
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

                    {/* Date Picker */}
                    <GlassCard className="rounded-full flex items-center p-1 gap-1 bg-slate-900/80 w-full md:w-auto justify-between md:justify-start">
                        <button
                            onClick={() => {
                                const newDate = new Date(selectedDate);
                                newDate.setDate(selectedDate.getDate() - 1);
                                setSelectedDate(newDate);
                            }}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <div className="px-4 min-w-[140px] text-center flex flex-col justify-center leading-none">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
                            </span>
                            <span className="text-sm font-bold text-white">
                                {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                        </div>

                        <button
                            onClick={() => {
                                const newDate = new Date(selectedDate);
                                newDate.setDate(selectedDate.getDate() + 1);
                                setSelectedDate(newDate);
                            }}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </GlassCard>
                </div>
            </div>

            {/* TOP SECTION: Wave Forecast Chart */}
            <div className="flex-[4] min-h-0 w-full">
                <WaveForecastChart
                    data={dailyData}
                    onTimeHover={(time) => {
                        if (time) setSelectedTime(time);
                    }}
                />
            </div>

            {/* BOTTOM SECTION: Split View */}
            <div className="flex-[3] min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">

                {/* Bottom Left: Wave Frequency Analysis */}
                <div className="min-h-[300px]">
                    <WaveFrequencyChart />
                </div>

                {/* Bottom Right: 3D Simulation */}
                <div className="min-h-[300px]">
                    <WaveSimulation
                        waveHeight={currentWaveHeight}
                        selectedTime={selectedTime}
                        onTimeChange={setSelectedTime}
                    />
                </div>

            </div>
        </div>
    );
}
