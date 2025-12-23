"use client";

import { useState, useRef, useEffect } from "react";

import { GlassCard } from "@/components/ui/glass-card";
import { Buoy } from "./FleetMap";
import { Wifi, Radio, Activity, CheckCircle2, XCircle, MapPin, AlertTriangle } from "lucide-react";

interface SidebarStatsProps {
    buoys: Buoy[];
}

export default function SidebarStats({ buoys }: SidebarStatsProps) {
    const [showDeploymentTooltip, setShowDeploymentTooltip] = useState(false);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const activeCount = buoys.filter(b => b.status === 'active').length;
    const inactiveCount = buoys.length - activeCount;

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
                setShowDeploymentTooltip(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <div className="flex flex-col gap-4 h-full">
            {/* Active Buoys Status */}
            <GlassCard className="p-5">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Buoy Status</h3>
                    <Activity className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="flex items-baseline gap-4">
                    <div className="flex flex-col">
                        <span className="text-4xl font-bold text-white">{activeCount}</span>
                        <span className="text-xs text-cyan-400 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Active
                        </span>
                    </div>
                    <div className="h-8 w-px bg-white/10"></div>
                    <div className="flex flex-col opacity-50">
                        <span className="text-2xl font-bold text-white">{inactiveCount}</span>
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Inactive
                        </span>
                    </div>
                </div>
            </GlassCard>

            {/* OTA Deployments - Expanded to fill gap */}
            <GlassCard className="p-5 overflow-visible relative z-20 flex-1 min-h-[150px]">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Deployed Units</h3>
                    <Radio className="w-4 h-4 text-emerald-400" />
                </div>

                <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
                    {buoys.filter(b => b.status === "active").map(buoy => (
                        <div key={buoy.id} className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                            <div className="flex flex-col">
                                <span className="font-bold text-white">{buoy.name}</span>
                                <span className="text-[10px] text-slate-400">{buoy.location}</span>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full border border-emerald-500/20">
                                    Latest V2.1
                                </span>
                            </div>
                        </div>
                    ))}
                    {buoys.filter(b => b.status === "active").length === 0 && (
                        <p className="text-slate-500 text-sm">No units deployed.</p>
                    )}
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs text-slate-500 text-center">Last global deploy: 2 hours ago</p>
                </div>
            </GlassCard>

            {/* Geofence Status */}
            <GlassCard className="p-5">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Geofence Status</h3>
                    <MapPin className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="space-y-3 max-h-[200px] overflow-y-auto custom-scrollbar pr-2">
                    {buoys.map(buoy => {
                        const drift = buoy.driftDistance || 0;
                        const isBreached = buoy.isBreached || false;

                        // Thresholds in degrees (approximate)
                        // 0.0001 deg ~ 11 meters
                        const yellowThreshold = 0.0005; // ~55m
                        const redThreshold = 0.001;     // ~111m

                        // Calculate percentage for bar (max visual at red threshold * 1.5)
                        const maxVisualDrift = redThreshold * 1.5;
                        const percentage = Math.min(100, (drift / maxVisualDrift) * 100);

                        let colorClass = 'bg-emerald-400';
                        let textColorClass = 'text-emerald-400';

                        if (isBreached || drift > redThreshold) {
                            colorClass = 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]';
                            textColorClass = 'text-red-500';
                        } else if (drift > yellowThreshold) {
                            colorClass = 'bg-yellow-400';
                            textColorClass = 'text-yellow-400';
                        }

                        return (
                            <div key={buoy.id} className="flex flex-col gap-1">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {(isBreached || drift > redThreshold) && <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />}
                                        <span className={`text-xs font-medium ${isBreached || drift > redThreshold ? 'text-red-400' : 'text-slate-300'}`}>
                                            {buoy.name}
                                        </span>
                                    </div>
                                    <span className={`text-xs font-mono font-bold ${textColorClass}`}>
                                        {drift.toFixed(5)}°
                                    </span>
                                </div>
                                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </GlassCard>
        </div>
    );
}
