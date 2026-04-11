"use client";

import { useState, useMemo, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { WaveForecastChart } from "@/components/waves/WaveForecastChart";
import { WaveFrequencyChart } from "@/components/waves/WaveFrequencyChart";
import { WaveSimulation } from "@/components/waves/WaveSimulation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getWaveForecast } from "@/app/actions/getWaveForecast";
import { WaveData } from "@/app/actions/getWaveData";

interface BuoyUnit {
    id: string;
    name: string;
    lat: number;
    lng: number;
}

interface WavesClientProps {
    units: BuoyUnit[];
    waveData: WaveData[];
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
// Now accepts optional realForecastData array (24 hourly values)
const generateDailyData = (unitName: string, dateStr: string, realForecastData?: number[]) => {
    // Create a base seed from unit name AND date string
    let seed = unitName.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) +
        dateStr.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);

    const data = [];
    for (let i = 0; i < 24; i++) {
        const time = `${i.toString().padStart(2, '0')}:00`;

        // Use seeded random values
        const random1 = seededRandom(seed + i * 100);
        const random2 = seededRandom(seed + i * 100 + 1);
        const random3 = seededRandom(seed + i * 100 + 2);
        const random4 = seededRandom(seed + i * 100 + 3);

        // Determine height: use Real Data if available, otherwise mock
        let height = 0;
        if (realForecastData && realForecastData[i] !== undefined) {
            height = realForecastData[i];
        } else {
            // Mock fallback
            const baseHeight = 2 + Math.sin((i + seed) / 3) * 1;
            height = Math.max(0.5, baseHeight + (random1 * 0.5));
        }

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
            pzt: parseFloat(pzt.toFixed(1)),
            em: parseFloat(em.toFixed(1))
        });

    }
    return data;
};

export function WavesClient({ units, waveData }: WavesClientProps) {
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);
    const [selectedTime, setSelectedTime] = useState("12:00");
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Cache for forecast data: { [unitId]: { [dateStr]: number[] } }
    const [forecastCache, setForecastCache] = useState<Record<string, Record<string, number[]>>>({});

    const currentUnit = units[currentUnitIndex] || { id: "default", name: "Unit 01", lat: 38.72, lng: -9.14 };
    const currentUnitName = currentUnit.name;

    // Fetch forecast when unit changes (if not already cached)
    useEffect(() => {
        const fetchForecast = async () => {
            // Check if we already have data for this unit (for at least today)
            const todayStr = new Date().toISOString().slice(0, 10);
            if (forecastCache[currentUnit.id] && forecastCache[currentUnit.id][todayStr]) {
                return;
            }

            const result = await getWaveForecast(currentUnit.lat, currentUnit.lng);
            if (result.success && result.forecast) {
                setForecastCache(prev => ({
                    ...prev,
                    [currentUnit.id]: result.forecast // result.forecast is { "2023-10-27": [h0, h1...], ... }
                }));
            }
        };

        fetchForecast();
    }, [currentUnit.id, currentUnit.lat, currentUnit.lng]); // Don't depend on whole forecastCache to avoid loops

    const nextDays = useMemo(() => getNext7Days(), []);

    const nextUnit = () => setCurrentUnitIndex((prev) => (prev + 1) % units.length);
    const prevUnit = () => setCurrentUnitIndex((prev) => (prev - 1 + units.length) % units.length);

    const dailyData = useMemo(() => {
        // Format selected date to YYYY-MM-DD for cache lookup
        // Note: toISOString uses UTC. Using local date components to match simple YYYY-MM-DD
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        const dateKey = `${year}-${month}-${day}`;

        const unitForecasts = forecastCache[currentUnit.id] || {};
        const realData = unitForecasts[dateKey];

        return generateDailyData(currentUnitName, selectedDate.toDateString(), realData);
    }, [currentUnitName, currentUnit.id, selectedDate, forecastCache]);

    // PSD Hourly Data Processing: Logic to map waveData to 00:00-23:00 timeline
    const psdHourlyData = useMemo(() => {
        // Initialize 24 slots
        const timeline = Array.from({ length: 24 }, (_, i) => ({
            time: `${i.toString().padStart(2, '0')}:00`,
            psd: 0,
        }));

        const selectedDateStr = selectedDate.toISOString().slice(0, 10);

        // Filter readings for current buoy and selected date
        const filteredReadings = waveData.filter(r => 
            r.buoyId === currentUnit.id && 
            r.measuredAt.slice(0, 10) === selectedDateStr
        );

        // Map to closest hour
        filteredReadings.forEach(reading => {
            const date = new Date(reading.measuredAt);
            const minutes = date.getMinutes();
            let hour = date.getHours();

            // Closest hour logic: 17:59 -> 18:00, 17:30 -> 18:00
            if (minutes >= 30) {
                hour = (hour + 1) % 24;
            }

            // In our 24-slot array, update the PSD value (square meters per hertz)
            // If multiple readings hit the same hour, the later one in the loop (usually newer data) wins
            timeline[hour].psd = reading.wavePeriod;
        });

        return timeline;
    }, [currentUnit.id, selectedDate, waveData]);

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

                                // Limit to 7 days in the past
                                const today = new Date();
                                const minDate = new Date(today);
                                minDate.setDate(today.getDate() - 7);
                                minDate.setHours(0, 0, 0, 0); // Normalize time
                                newDate.setHours(0, 0, 0, 0);

                                if (newDate >= minDate) {
                                    setSelectedDate(newDate);
                                }
                            }}
                            disabled={(() => {
                                const today = new Date();
                                const minDate = new Date(today);
                                minDate.setDate(today.getDate() - 7);
                                minDate.setHours(0, 0, 0, 0);
                                const checkDate = new Date(selectedDate);
                                checkDate.setHours(0, 0, 0, 0);
                                return checkDate <= minDate;
                            })()}
                            className={`w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition ${(() => {
                                const today = new Date();
                                const minDate = new Date(today);
                                minDate.setDate(today.getDate() - 7);
                                minDate.setHours(0, 0, 0, 0);
                                const checkDate = new Date(selectedDate);
                                checkDate.setHours(0, 0, 0, 0);
                                return checkDate <= minDate ? "opacity-30 cursor-not-allowed hover:bg-transparent" : "";
                            })()
                                }`}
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

                                // Limit to 7 days from today
                                const today = new Date();
                                const maxDate = new Date(today);
                                maxDate.setDate(today.getDate() + 7);
                                maxDate.setHours(0, 0, 0, 0); // Normalize time for comparison
                                newDate.setHours(0, 0, 0, 0);

                                if (newDate <= maxDate) {
                                    setSelectedDate(newDate);
                                }
                            }}
                            disabled={(() => {
                                const today = new Date();
                                const maxDate = new Date(today);
                                maxDate.setDate(today.getDate() + 7);
                                maxDate.setHours(0, 0, 0, 0);
                                const checkDate = new Date(selectedDate);
                                checkDate.setHours(0, 0, 0, 0);
                                return checkDate >= maxDate;
                            })()}
                            className={`w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition ${(() => {
                                const today = new Date();
                                const maxDate = new Date(today);
                                maxDate.setDate(today.getDate() + 7);
                                maxDate.setHours(0, 0, 0, 0);
                                const checkDate = new Date(selectedDate);
                                checkDate.setHours(0, 0, 0, 0);
                                return checkDate >= maxDate ? "opacity-30 cursor-not-allowed hover:bg-transparent" : "";
                            })()
                                }`}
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
                    <WaveFrequencyChart data={psdHourlyData} />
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
