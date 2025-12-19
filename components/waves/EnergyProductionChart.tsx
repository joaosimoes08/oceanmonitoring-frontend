"use client";

import { GlassCard } from "@/components/ui/glass-card";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";

interface EnergyProductionChartProps {
    data: { time: string; pzt: number; em: number }[];
}

export function EnergyProductionChart({ data }: EnergyProductionChartProps) {
    return (
        <GlassCard className="p-6 h-full flex flex-col">
            <div className="mb-4">
                <h3 className="text-lg font-bold text-white">Energy Production Estimate</h3>
                <p className="text-sm text-slate-400">PZT vs EM Technology (kWh)</p>
            </div>
            <div className="flex-1 min-h-[200px] w-full [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            unit="kWh"
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "rgba(15, 23, 42, 0.9)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "8px",
                                color: "#fff",
                            }}
                            cursor={false}
                        />
                        <Legend verticalAlign="top" height={36} />
                        <Line
                            type="monotone"
                            dataKey="pzt"
                            name="PZT Production"
                            stroke="#a855f7" // Purple
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, strokeWidth: 0, fill: "#a855f7" }}
                        />
                        <Line
                            type="monotone"
                            dataKey="em"
                            name="EM Production"
                            stroke="#22c55e" // Green
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, strokeWidth: 0, fill: "#22c55e" }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}
