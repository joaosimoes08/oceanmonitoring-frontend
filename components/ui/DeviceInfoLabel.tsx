interface DeviceInfoLabelProps {
    deviceName: string;
    powerOutput: number;
    unit?: string;
    color?: string;
    className?: string;
}

export function DeviceInfoLabel({
    deviceName,
    powerOutput,
    unit = "W",
    color = "cyan",
    className = ""
}: DeviceInfoLabelProps) {
    const colorClasses = {
        cyan: "border-cyan-500/30 bg-cyan-500/5 text-cyan-400",
        purple: "border-purple-500/30 bg-purple-500/5 text-purple-400",
        green: "border-emerald-500/30 bg-emerald-500/5 text-emerald-400",
    }[color] || "border-cyan-500/30 bg-cyan-500/5 text-cyan-400";

    return (
        <div className={`backdrop-blur-md border rounded-lg p-2 ${colorClasses} ${className}`}>
            <div className="text-xs font-medium opacity-80">{deviceName}</div>
            <div className="text-sm font-bold">
                {powerOutput.toFixed(2)} {unit}
            </div>
        </div>
    );
}
