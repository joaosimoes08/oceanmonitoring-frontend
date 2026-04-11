"use client";

import { GlassCard } from "@/components/ui/glass-card";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    ReferenceDot,
} from "recharts";

interface PsdDataPoint {
    time: string;
    psd: number;
}

interface WaveFrequencyChartProps {
    data: PsdDataPoint[];
}

export function WaveFrequencyChart({ data }: WaveFrequencyChartProps) {
    // Find peak PSD in the daily timeline
    const peak = (data && data.length > 0) 
        ? data.reduce((max, curr) => curr.psd > max.psd ? curr : max, data[0])
        : { time: "00:00", psd: 0 };

    return (
        <GlassCard className="p-4 h-full flex flex-col">
            <div className="mb-4 flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-white">Wave PSD Analysis</h3>
                    <p className="text-sm text-slate-400">Power Spectral Density (m²/Hz) over 24h</p>
                </div>
                <div className="text-right">
                    <div className="text-xs text-slate-400 uppercase tracking-wider">Peak PSD Today</div>
                    <div className="text-2xl font-bold text-emerald-400">{peak.psd.toFixed(2)}</div>
                    <div className="text-xs text-slate-500">at {peak.time}</div>
                </div>
            </div>

            <div className="flex-1 min-h-[250px] w-full [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 10, right: 10, left: -20, bottom: 35 }}
                    >
                        <defs>
                            <linearGradient id="colorPsd" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                                <stop offset="50%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="100%" stopColor="#10b981" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis
                            dataKey="time"
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            interval={3} // Show fewer labels for clarity
                        />
                        <YAxis
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'm²/Hz', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 12 }}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "rgba(15, 23, 42, 0.9)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "8px",
                                color: "#fff",
                            }}
                            itemStyle={{ color: "#10b981" }}
                            cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                            formatter={(value: number) => [`${value} m²/Hz`, "PSD"]}
                            labelFormatter={(label) => `Time: ${label}`}
                        />

                        {/* Peak Marker Line */}
                        <ReferenceLine x={peak.time} stroke="#10b981" strokeDasharray="3 3" strokeOpacity={0.5} />

                        {/* Peak Dot */}
                        <ReferenceDot x={peak.time} y={peak.psd} r={4} fill="#10b981" stroke="#fff" strokeWidth={2} />

                        <Area
                            type="monotone"
                            dataKey="psd"
                            stroke="#10b981"
                            strokeWidth={2}
                            fill="url(#colorPsd)"
                            animationDuration={1000}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Data Source Note */}
            <div className="mt-2 p-2 rounded bg-white/5 border border-white/5 text-[10px] text-slate-500 font-mono">
                // Real-time telemetry: Frequency energy data integrated from wave_period readings.
            </div>
        </GlassCard>
    );
}

