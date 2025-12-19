"use client";

import { useEffect, useState } from "react";
import { AreaChart, Area, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { GlassCard } from "@/components/ui/glass-card";

const data = [
  { time: '00:00', height: 1.2, tide: 0.5 },
  { time: '04:00', height: 2.1, tide: 0.8 },
  { time: '08:00', height: 1.5, tide: 1.2 },
  { time: '12:00', height: 1.8, tide: 0.9 },
  { time: '16:00', height: 2.5, tide: 1.5 },
  { time: '20:00', height: 1.4, tide: 1.0 },
  { time: '24:00', height: 1.9, tide: 0.7 },
];

export function WaveChart() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <GlassCard className="flex flex-col p-2 w-full h-full max-w-full">
      <h3 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Ocean Variability & Tide Chart</h3>

      <div className="flex-1 w-full min-h-0">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorTide" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="time" hide />
              <YAxis hide domain={[0, 4]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', fontSize: '12px' }}
                itemStyle={{ color: '#e2e8f0' }}
                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
              />
              <Area
                type="monotone"
                dataKey="height"
                stroke="#06b6d4"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorHeight)"
                name="Wave Height (m)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="tide"
                stroke="#f59e0b"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTide)"
                name="Tide Level (m)"
                isAnimationActive={false}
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