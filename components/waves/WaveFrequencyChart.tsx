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

export function WaveFrequencyChart() {
    // Mock PSD Data (Bell curve shape to simulate wave spectrum)
    // In a real app, this would be computed via FFT from IMU acceleration data
    const data = Array.from({ length: 50 }, (_, i) => {
        const freq = 0.05 + i * 0.01; // 0.05Hz to 0.54Hz
        // Gaussian-like peak around 0.25Hz
        const peakFreq = 0.25;
        const width = 0.05;
        const psd = 2.5 * Math.exp(-0.5 * Math.pow((freq - peakFreq) / width, 2)) + Math.random() * 0.1;

        return {
            frequency: parseFloat(freq.toFixed(2)),
            psd: parseFloat(psd.toFixed(3)),
        };
    });

    // Find peak
    const peak = data.reduce((max, curr) => curr.psd > max.psd ? curr : max, data[0]);
    const dominantPeriod = (1 / peak.frequency).toFixed(1);

    return (
        <GlassCard className="p-6 h-full flex flex-col">
            <div className="mb-4 flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-white">Wave Frequency Analysis</h3>
                    <p className="text-sm text-slate-400">Power Spectral Density (PSD)</p>
                </div>
                <div className="text-right">
                    <div className="text-xs text-slate-400 uppercase tracking-wider">Dominant Period</div>
                    <div className="text-2xl font-bold text-emerald-400">{dominantPeriod}s</div>
                    <div className="text-xs text-slate-500">Freq: {peak.frequency} Hz</div>
                </div>
            </div>

            <div className="flex-1 min-h-[250px] w-full [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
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
                            dataKey="frequency"
                            stroke="#94a3b8"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -10, fill: '#64748b', fontSize: 12 }}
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
                            labelFormatter={(label) => `${label} Hz`}
                        />

                        {/* Peak Marker Line */}
                        <ReferenceLine x={peak.frequency} stroke="#10b981" strokeDasharray="3 3" strokeOpacity={0.5} />

                        {/* Peak Dot */}
                        <ReferenceDot x={peak.frequency} y={peak.psd} r={4} fill="#10b981" stroke="#fff" strokeWidth={2} />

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

            {/* Data Injection Note */}
            <div className="mt-2 p-2 rounded bg-white/5 border border-white/5 text-[10px] text-slate-500 font-mono">
                // TODO: Inject real IMU acceleration data here and compute FFT
            </div>
        </GlassCard>
    );
}
