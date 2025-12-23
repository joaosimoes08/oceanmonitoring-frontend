"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts';
import { GlassCard } from "@/components/ui/glass-card";

interface WaveChartProps {
  data?: any[];
}

export function WaveChart({ data }: WaveChartProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const chartData = data || [
    { time: '00:00', height: 1.2, tide: 0.5 },
    { time: '04:00', height: 2.1, tide: 0.8 },
    { time: '08:00', height: 1.5, tide: 1.2 },
    { time: '12:00', height: 1.8, tide: 0.9 },
    { time: '16:00', height: 2.5, tide: 1.5 },
    { time: '20:00', height: 1.4, tide: 1.0 },
    { time: '24:00', height: 1.9, tide: 0.7 },
  ];

  return (
    <GlassCard className="flex flex-col p-2 w-full h-full max-w-full">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase">Ocean Variability & Tide Chart</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-[#22d3ee] rounded-[2px]" />
            <span className="text-[9px] text-slate-400 font-medium uppercase">Wave Height</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-[#f59e0b] rounded-[2px]" />
            <span className="text-[9px] text-slate-400 font-medium uppercase">Tide Level</span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorTide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} strokeOpacity={0.5} />
              <XAxis
                dataKey="time"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                domain={['auto', 'auto']}
                unit="m"
              />
              <ReferenceLine y={0} stroke="#475569" strokeDasharray="3 3" strokeOpacity={0.8} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }}
                itemStyle={{ color: '#e2e8f0' }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
              />
              <Area
                type="monotone"
                dataKey="height"
                stroke="#22d3ee"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorHeight)"
                name="Wave Height (m)"
                isAnimationActive={false}
                baseValue="dataMin"
              />
              <Area
                type="monotone"
                dataKey="tide"
                stroke="#f59e0b"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorTide)"
                name="Tide Level (m)"
                isAnimationActive={false}
                baseValue="dataMin"
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full bg-white/5 animate-pulse rounded" />
        )}
      </div>
    </GlassCard>
  );
}