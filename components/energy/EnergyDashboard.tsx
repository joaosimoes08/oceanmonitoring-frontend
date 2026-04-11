"use client";

import { useState, useEffect } from "react";
import { Zap, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { ElectromagneticHarvester } from "@/components/energy/ElectromagneticHarvester";
import { PiezoelectricHarvester } from "@/components/energy/PiezoelectricHarvester";
import { EnergyStorage } from "@/components/energy/EnergyStorage";
import { CombinedEnergyGraph } from "@/components/energy/CombinedEnergyGraph";
import { GlassCard } from "@/components/ui/glass-card";
import { EnergyReading } from "@/app/actions/getEnergyReadings";
import { getBuoyBattery } from "@/app/actions/getBuoyBattery";

interface EnergyDashboardProps {
    units: { id: string, name: string }[];
    readings: EnergyReading[];
}

export function EnergyDashboard({ units, readings }: EnergyDashboardProps) {
    const router = useRouter();
    const [currentUnitIndex, setCurrentUnitIndex] = useState(0);

    const nextUnit = () => setCurrentUnitIndex((prev) => (prev + 1) % units.length);
    const prevUnit = () => setCurrentUnitIndex((prev) => (prev - 1 + units.length) % units.length);

    const currentUnit = units[currentUnitIndex] || { id: "unit-01", name: "Unit 01" };
    const currentUnitName = currentUnit.name;

    const [batteryData, setBatteryData] = useState<Record<string, number>>({});
    const [prevBatteryData, setPrevBatteryData] = useState<Record<string, number>>({});

    // Load initial data from localStorage after mount to avoid SSR hydration mismatches
    useEffect(() => {
        try {
            const savedCurrent = localStorage.getItem('ocean_monitoring_current_battery');
            const savedPrev = localStorage.getItem('ocean_monitoring_prev_battery');
            if (savedCurrent) setBatteryData(JSON.parse(savedCurrent));
            if (savedPrev) setPrevBatteryData(JSON.parse(savedPrev));
        } catch (e) {
            console.error("Failed to load battery state from localStorage", e);
        }
    }, []);

    useEffect(() => {
        const fetchBattery = async () => {
            const res = await getBuoyBattery();
            if (res.success && res.data) {
                setBatteryData(current => {
                    const newData = res.data!;
                    let hasChanges = false;
                    const newCurrent = { ...current };

                    setPrevBatteryData(oldPrev => {
                        const newPrev = { ...oldPrev };
                        for (const key in newData) {
                            if (current[key] !== undefined && current[key] !== newData[key]) {
                                newPrev[key] = current[key];
                                hasChanges = true;
                            }
                            newCurrent[key] = newData[key];
                        }
                        
                        // Update localStorage and return
                        const nextPrev = hasChanges || Object.keys(oldPrev).length === 0 ? (hasChanges ? newPrev : current) : oldPrev;
                        localStorage.setItem('ocean_monitoring_prev_battery', JSON.stringify(nextPrev));
                        return nextPrev;
                    });

                    localStorage.setItem('ocean_monitoring_current_battery', JSON.stringify(newCurrent));
                    return newCurrent;
                });
            }
        };

        fetchBattery();
        const interval = setInterval(fetchBattery, 60000); // 1 minute interval
        return () => clearInterval(interval);
    }, []);

    // Filter readings for current unit and sort by recordedAt ascending (old to new)
    const unitReadings = readings
        .filter(r => r.buoyId === currentUnit.id)
        .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime());

    // Extract the latest values
    const latestReading = unitReadings.length > 0 ? unitReadings[unitReadings.length - 1] : null;
    const electroPower = latestReading ? latestReading.electromagneticPower : 0;
    const piezoPower = latestReading ? latestReading.piezoelectricPower : 0;
    const batteryLevel = latestReading ? latestReading.batteryLevel : 0;
    const consumption = latestReading ? latestReading.consumption : 0;

    // Generate hourly graph data (00:00 to 23:00)
    const graphData = Array.from({ length: 24 }, (_, i) => ({
        time: `${i.toString().padStart(2, '0')}:00`,
        electro: null as number | null,
        piezo: null as number | null,
    }));

    unitReadings.forEach(r => {
        const date = new Date(r.recordedAt);
        let nearestHour = date.getHours();
        if (date.getMinutes() >= 30) {
            nearestHour = (nearestHour + 1) % 24;
        }
        
        // Overwrite earlier occurrences to keep the newest reading mapping to this hour
        graphData[nearestHour].electro = r.electromagneticPower;
        graphData[nearestHour].piezo = r.piezoelectricPower;
    });

    const percentage = batteryData[currentUnit.id] ?? 78;
    const prevPercentage = prevBatteryData[currentUnit.id] ?? percentage;
    const flow = percentage - prevPercentage;

    return (
        <div className="flex flex-col gap-3 w-full max-w-[1600px] mx-auto relative overflow-x-hidden">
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
            <div className="flex flex-col gap-4 z-10 flex-1">


                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:h-[400px] h-auto text-center">
                    {/* Left: Electromagnet */}
                    <div className="block h-full transition-transform hover:scale-[1.02]">
                        <ElectromagneticHarvester voltage={electroPower} />
                    </div>

                    {/* Middle: Battery Storage */}
                    <EnergyStorage
                        percentage={percentage}
                        flow={flow}
                        totalInputPower={electroPower + piezoPower}
                        consumption={consumption || 1.8}
                    />

                    {/* Right: Piezoelectric */}
                    <div className="block h-full transition-transform hover:scale-[1.02]">
                        <PiezoelectricHarvester voltage={piezoPower} />
                    </div>
                </div>

                {/* Bottom Row: Graph */}
                <div className="flex-1 min-h-[300px]">
                    <CombinedEnergyGraph data={graphData} />
                </div>

            </div>
        </div>
    );
}
