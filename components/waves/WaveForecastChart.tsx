import { useState } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
} from "recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface WaveForecastChartProps {
    data: {
        time: string;
        height: number;
        measured?: number;
        eligible?: number;
    }[];
    onTimeHover?: (time: string | null) => void;
}

export function WaveForecastChart({ data, onTimeHover }: WaveForecastChartProps) {
    const [mode, setMode] = useState(0); // 0: Forecast, 1: Measured, 2: Eligible

    const modes = [
        {
            title: "Wave Height Forecast (24h)",
            description: "Expected wave height in meters",
            key: "height",
            color: "#22d3ee", // Cyan
            gradientId: "colorHeight"
        },
        {
            title: "Measured Values (24h)",
            description: "Real-time sensor measurements",
            key: "measured",
            color: "#34d399", // Emerald
            gradientId: "colorMeasured"
        },
        {
            title: "Eligible Wave Curve",
            description: "Calculated eligible wave height for energy conversion",
            key: "eligible",
            color: "#a78bfa", // Purple
            gradientId: "colorEligible"
        }
    ];

    const currentMode = modes[mode];

    const nextMode = () => setMode((prev) => (prev + 1) % modes.length);
    const prevMode = () => setMode((prev) => (prev - 1 + modes.length) % modes.length);

    return (
        <GlassCard className="p-6 h-full flex flex-col">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={prevMode}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <h3 className="text-lg font-bold text-white select-none min-w-[240px] text-center">
                            {currentMode.title}
                        </h3>
                        <button
                            onClick={nextMode}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors text-slate-400 hover:text-white"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                    <p className="text-sm text-slate-400 text-center mt-1">{currentMode.description}</p>
                </div>

                {/* Legend/Indicator */}
                <div className="flex gap-1">
                    {modes.map((m, i) => (
                        <div
                            key={i}
                            className={`w-2 h-2 rounded-full transition-all ${i === mode ? 'bg-white scale-125' : 'bg-white/20'}`}
                        />
                    ))}
                </div>
            </div>

            <div className="flex-1 min-h-[250px] w-full [&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                        data={data}
                        margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                        onMouseMove={(e) => {
                            if (e.activeLabel && onTimeHover) {
                                onTimeHover(String(e.activeLabel));
                            }
                        }}
                        onMouseLeave={() => onTimeHover && onTimeHover(null)}
                    >
                        <defs>
                            {/* Dynamic Gradient based on current color */}
                            <linearGradient id={currentMode.gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={currentMode.color} stopOpacity={0.8} />
                                <stop offset="50%" stopColor={currentMode.color} stopOpacity={0.5} />
                                <stop offset="100%" stopColor={currentMode.color} stopOpacity={0.1} />
                            </linearGradient>
                            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                                <feGaussianBlur stdDeviation="2" result="blur" />
                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                            </filter>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={true} horizontal={true} />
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
                            unit="m"
                            domain={[0, 'auto']}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "rgba(15, 23, 42, 0.9)",
                                border: "1px solid rgba(255,255,255,0.1)",
                                borderRadius: "8px",
                                color: "#fff",
                            }}
                            itemStyle={{ color: currentMode.color }}
                            cursor={false}
                            formatter={(value: number) => [`${value} meters`, "Height"]}
                        />
                        {/* Back "Shadow" Area for Depth Effect */}
                        <Area
                            key={`${currentMode.key}-shadow`} // Force re-render on mode change
                            type="monotone"
                            dataKey={currentMode.key}
                            stroke="none"
                            fill={currentMode.color}
                            fillOpacity={0.1}
                            transform="translate(4, 4)"
                            animationDuration={500}
                            tooltipType="none"
                        />
                        {/* Main Volume Area */}
                        <Area
                            key={currentMode.key} // Force re-render on mode change
                            type="monotone"
                            dataKey={currentMode.key}
                            stroke={currentMode.color}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#${currentMode.gradientId})`}
                            activeDot={{ r: 6, strokeWidth: 0, fill: "#fff" }}
                            filter="url(#glow)"
                            animationDuration={500}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </GlassCard>
    );
}
