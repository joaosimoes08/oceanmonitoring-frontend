"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { ArrowLeft, Zap, Layers, Activity } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line
} from 'recharts';
import { Suspense } from "react";

// Mock Data - PZT typically has spikier generation
const dailyGenerationData = [
    { time: '00:00', value: 40 }, { time: '04:00', value: 30 },
    { time: '08:00', value: 120 }, { time: '12:00', value: 180 },
    { time: '16:00', value: 150 }, { time: '20:00', value: 90 },
    { time: '23:59', value: 50 },
];

// High voltage spikes, unstable raw
const voltageData = [
    { time: '0ms', raw: 2.1, rectified: 3.3 },
    { time: '10ms', raw: 24.5, rectified: 3.3 },
    { time: '20ms', raw: 5.2, rectified: 3.3 },
    { time: '30ms', raw: 32.1, rectified: 3.3 },
    { time: '40ms', raw: 8.4, rectified: 3.3 },
    { time: '50ms', raw: 1.2, rectified: 3.2 },
];

export default function PiezoelectricPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center"><div className="w-8 h-8 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div></div>}>
            <PiezoelectricContent />
        </Suspense>
    );
}

function PiezoelectricContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const unitParam = searchParams.get("unit") || "Unit 01";

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
            {/* Background glow - Purple for PZT */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="flex items-center gap-4 z-10">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-wide">PZT Sheets Harvester</h1>
                    <span className="text-sm text-purple-400 font-mono">ID: PZT-088-X • {unitParam}</span>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 z-10">
                {/* Visual Representation Placeholder */}
                <GlassCard className="col-span-1 md:col-span-1 h-64 md:h-auto flex items-center justify-center bg-slate-900/50 border-white/10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-purple-500/5 animate-pulse" />
                    <div className="relative z-10 text-center">
                        <div className="w-32 h-32 mx-auto rounded-lg border-2 border-purple-500/50 shadow-[0_0_30px_rgba(168,85,247,0.3)] flex items-center justify-center mb-4 transform -rotate-12">
                            <Layers className="w-12 h-12 text-purple-400" />
                        </div>
                        <h3 className="text-white font-bold">Resonating</h3>
                        <p className="text-xs text-slate-400">High Frequency Strain</p>
                    </div>
                </GlassCard>

                {/* Primary Metric - Daily Generation */}
                <GlassCard className="col-span-1 md:col-span-2 p-6 bg-slate-900/50 border-white/10 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-slate-400 text-sm uppercase tracking-wider">Daily Generation</h3>
                            <div className="flex items-baseline gap-2 mt-2">
                                <span className="text-4xl md:text-5xl font-bold text-white glow-text">450</span>
                                <span className="text-slate-500 font-bold">kWh</span>
                            </div>
                        </div>
                        <div className="bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                            95% Eff
                        </div>
                    </div>

                    <div className="h-48 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dailyGenerationData}>
                                <defs>
                                    <linearGradient id="colorValuePurple" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} unit="W" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                                    itemStyle={{ color: '#d8b4fe' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorValuePurple)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Battery Status */}
                <GlassCard className="col-span-1 md:col-span-1 p-6 bg-slate-900/50 border-white/10">
                    <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Storage Bank</h3>
                    <div className="flex flex-col items-center justify-center h-[200px]">
                        <div className="relative w-24 h-40 border-4 border-slate-700 rounded-2xl p-2 flex flex-col justify-end">
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-3 bg-slate-700 rounded-t-sm" />
                            {/* Fill Level */}
                            <div className="w-full h-[60%] bg-purple-500 rounded-md animate-pulse shadow-[0_0_20px_rgba(168,85,247,0.4)]" />

                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl font-bold text-white drop-shadow-md">60%</span>
                            </div>
                        </div>
                        <span className="mt-4 text-purple-400 text-sm font-medium flex items-center gap-1">
                            <Activity className="w-3 h-3" /> Stabilizing
                        </span>
                    </div>
                </GlassCard>
            </div>

            {/* Secondary Charts - Voltage */}
            <div className="grid grid-cols-1 gap-6 z-10">
                <GlassCard className="p-6 bg-slate-900/50 border-white/10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-slate-400 text-sm uppercase tracking-wider flex items-center gap-2">
                            <Zap className="w-4 h-4 text-yellow-400" />
                            Piezo Spike Analysis
                        </h3>
                        <div className="flex gap-4 text-xs">
                            <span className="flex items-center gap-1 text-slate-400">
                                <div className="w-2 h-2 rounded-full bg-yellow-400" /> Raw Voltage (Piezo)
                            </span>
                            <span className="flex items-center gap-1 text-slate-400">
                                <div className="w-2 h-2 rounded-full bg-purple-500" /> Regulated Output
                            </span>
                        </div>
                    </div>

                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={voltageData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} unit="V" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                                />
                                <Line type="linear" dataKey="raw" stroke="#facc15" strokeWidth={2} dot={{ r: 3 }} />
                                <Line type="stepAfter" dataKey="rectified" stroke="#d8b4fe" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
