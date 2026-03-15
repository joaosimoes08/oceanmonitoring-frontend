"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { ArrowLeft, Zap, Battery, Activity } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, BarChart, Bar, Cell
} from 'recharts';
import { Suspense } from "react";

// Mock Data
const dailyGenerationData = [
    { time: '00:00', value: 120 }, { time: '04:00', value: 80 },
    { time: '08:00', value: 250 }, { time: '12:00', value: 450 },
    { time: '16:00', value: 380 }, { time: '20:00', value: 200 },
    { time: '23:59', value: 150 },
];

const voltageData = [
    { time: '0s', raw: 12.5, rectified: 4.2 },
    { time: '1s', raw: 15.2, rectified: 4.3 },
    { time: '2s', raw: 8.4, rectified: 4.1 },
    { time: '3s', raw: 18.9, rectified: 4.4 },
    { time: '4s', raw: 14.2, rectified: 4.2 },
    { time: '5s', raw: 6.5, rectified: 4.0 },
];

export default function ElectromagneticPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-950 p-6 flex justify-center items-center"><div className="w-8 h-8 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div></div>}>
            <ElectromagneticContent />
        </Suspense>
    );
}

function ElectromagneticContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const unitParam = searchParams.get("unit") || "Unit 01";

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="flex items-center gap-4 z-10">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-wide">Electromagnetic Coil Harvester</h1>
                    <span className="text-sm text-cyan-400 font-mono">ID: EM-001-A • {unitParam}</span>
                </div>
            </div>

            {/* Main Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 z-10">
                {/* Visual Representation Placeholder */}
                <GlassCard className="col-span-1 md:col-span-1 h-64 md:h-auto flex items-center justify-center bg-slate-900/50 border-white/10 relative overflow-hidden">
                    <div className="absolute inset-0 bg-cyan-500/5 animate-pulse" />
                    <div className="relative z-10 text-center">
                        <div className="w-32 h-32 mx-auto rounded-full border-2 border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.3)] flex items-center justify-center mb-4">
                            <Zap className="w-12 h-12 text-cyan-400" />
                        </div>
                        <h3 className="text-white font-bold">Active</h3>
                        <p className="text-xs text-slate-400">Coil Movement Detected</p>
                    </div>
                </GlassCard>

                {/* Primary Metric - Daily Generation */}
                <GlassCard className="col-span-1 md:col-span-2 p-6 bg-slate-900/50 border-white/10 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-slate-400 text-sm uppercase tracking-wider">Daily Generation</h3>
                            <div className="flex items-baseline gap-2 mt-2">
                                <span className="text-4xl md:text-5xl font-bold text-white glow-text">1,500</span>
                                <span className="text-slate-500 font-bold">kWh</span>
                            </div>
                        </div>
                        <div className="bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 text-emerald-400 text-xs font-bold">
                            +12% vs avg
                        </div>
                    </div>

                    <div className="h-48 w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dailyGenerationData}>
                                <defs>
                                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} unit="W" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                                    itemStyle={{ color: '#22d3ee' }}
                                />
                                <Area type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>

                {/* Battery Status */}
                <GlassCard className="col-span-1 md:col-span-1 p-6 bg-slate-900/50 border-white/10">
                    <h3 className="text-slate-400 text-sm uppercase tracking-wider mb-4">Battery Feed</h3>
                    <div className="flex flex-col items-center justify-center h-[200px]">
                        <div className="relative w-24 h-40 border-4 border-slate-700 rounded-2xl p-2 flex flex-col justify-end">
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-3 bg-slate-700 rounded-t-sm" />
                            {/* Fill Level */}
                            <div className="w-full h-[85%] bg-emerald-500 rounded-md animate-pulse shadow-[0_0_20px_rgba(16,185,129,0.4)]" />

                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl font-bold text-white drop-shadow-md">85%</span>
                            </div>
                        </div>
                        <span className="mt-4 text-emerald-400 text-sm font-medium flex items-center gap-1">
                            <Zap className="w-3 h-3 fill-current" /> Charging
                        </span>
                    </div>
                </GlassCard>
            </div>

            {/* Secondary Charts - Voltage */}
            <div className="grid grid-cols-1 gap-6 z-10">
                <GlassCard className="p-6 bg-slate-900/50 border-white/10">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-slate-400 text-sm uppercase tracking-wider flex items-center gap-2">
                            <Activity className="w-4 h-4 text-purple-400" />
                            Voltage Rectification Analysis
                        </h3>
                        <div className="flex gap-4 text-xs">
                            <span className="flex items-center gap-1 text-slate-400">
                                <div className="w-2 h-2 rounded-full bg-purple-500" /> Raw Input
                            </span>
                            <span className="flex items-center gap-1 text-slate-400">
                                <div className="w-2 h-2 rounded-full bg-emerald-400" /> Rectified Output (BQ25570)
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
                                <Line type="monotone" dataKey="raw" stroke="#a855f7" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                                <Line type="stepAfter" dataKey="rectified" stroke="#34d399" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
