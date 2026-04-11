import { GlassCard } from "@/components/ui/glass-card";
import {
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
} from "recharts";

interface WaveForecastChartProps {
    data: {
        time: string;
        height: number;
    }[];
    onTimeHover?: (time: string | null) => void;
}

export function WaveForecastChart({ data, onTimeHover }: WaveForecastChartProps) {
    const chartColor = "#22d3ee"; // Cyan for Forecast

    return (
        <GlassCard className="p-6 h-full flex flex-col">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white">
                        Wave Height Forecast (24h)
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">Expected wave height in meters</p>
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
                            <linearGradient id="colorHeight" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={chartColor} stopOpacity={0.8} />
                                <stop offset="50%" stopColor={chartColor} stopOpacity={0.5} />
                                <stop offset="100%" stopColor={chartColor} stopOpacity={0.1} />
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
                            itemStyle={{ color: chartColor }}
                            cursor={false}
                            formatter={(value: number) => [`${value} meters`, "Height"]}
                        />
                        
                        {/* Main Volume Area */}
                        <Area
                            type="monotone"
                            dataKey="height"
                            stroke={chartColor}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorHeight)"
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

