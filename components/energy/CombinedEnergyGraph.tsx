"use client";

import { GlassCard } from "@/components/ui/glass-card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface CombinedEnergyGraphProps {
    data: { time: string, electro: number | null, piezo: number | null }[];
}

export function CombinedEnergyGraph({ data }: CombinedEnergyGraphProps) {
    const chartData = data && data.length > 0 ? data : [
        { time: 'No data', electro: 0, piezo: 0 }
    ];

    return (
        <GlassCard className="p-6 w-full h-full bg-slate-900/50 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h3 className="text-slate-400 text-sm uppercase tracking-wider font-semibold">Instantaneous Output Voltage</h3>
                    <p className="text-[10px] text-slate-500">24-Hour Rectified Analysis</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-cyan-500" />
                        <span className="text-xs text-slate-300">Electromagnetic</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-purple-500" />
                        <span className="text-xs text-slate-300">Piezoelectric</span>
                    </div>
                </div>
            </div>

            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                        <defs>
                            <linearGradient id="colorElectro" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorPiezo" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => val >= 1000 ? `${(val/1000).toFixed(1)}V` : `${Math.round(val)}mV`} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                            itemStyle={{ fontSize: '12px' }}
                            formatter={(value: any, name: string) => [
                                typeof value === 'number' 
                                    ? (value >= 1000 ? `${(value/1000).toFixed(1)} V` : `${Math.round(value)} mV`)
                                    : 'No data', 
                                name
                            ]}
                        />
                        <Area
                            type="monotone"
                            dataKey="electro"
                            name="Electromagnetic"
                            stroke="#06b6d4"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorElectro)"
                            activeDot={{ r: 6, strokeWidth: 0 }}
                            connectNulls={true}
                        />
                        <Area
                            type="monotone"
                            dataKey="piezo"
                            name="Piezoelectric"
                            stroke="#a855f7"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorPiezo)"
                            activeDot={{ r: 6, strokeWidth: 0 }}
                            connectNulls={true}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}
