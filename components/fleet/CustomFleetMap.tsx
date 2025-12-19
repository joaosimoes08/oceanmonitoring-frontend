"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3-geo";
import { GlassCard } from "@/components/ui/glass-card";
import { Upload, Wifi, Battery, MapPin, X } from "lucide-react";
import { portugalGeo } from "./portugalGeo";
import { Buoy } from "./FleetMap"; // Re-using Buoy interface
import { motion, AnimatePresence } from "framer-motion";

interface CustomFleetMapProps {
    buoys: Buoy[];
    onBuoySelect?: (buoy: Buoy) => void;
}

export default function CustomFleetMap({ buoys, onBuoySelect }: CustomFleetMapProps) {
    const [selectedBuoy, setSelectedBuoy] = useState<Buoy | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    // Handle resize
    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight
                });
            }
        };
        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    // D3 Projection
    const { path, projection } = useMemo(() => {
        // Center on Portugal with padding to reduce visual size
        const padding = 50;
        const projection = d3.geoMercator()
            .fitExtent([[padding, padding], [dimensions.width - padding, dimensions.height - padding]], portugalGeo as any);

        const path = d3.geoPath().projection(projection);
        return { path, projection };
    }, [dimensions]);

    const handleBuoyClick = (buoy: Buoy) => {
        setSelectedBuoy(buoy);
        if (onBuoySelect) onBuoySelect(buoy);
    };

    // Calculate zoom transform based on selected buoy
    const transform = useMemo(() => {
        if (!selectedBuoy) return { x: 0, y: 0, k: 1 };

        const [x, y] = projection([selectedBuoy.lng, selectedBuoy.lat]) || [0, 0];
        // Zoom in (scale 3) and center on the buoy
        return {
            x: dimensions.width / 2 - x * 3,
            y: dimensions.height / 2 - y * 3,
            k: 3
        };
    }, [selectedBuoy, dimensions, projection]);

    return (
        <div ref={containerRef} className="w-full h-full relative bg-slate-950 overflow-hidden">

            {/* Background Grid/Effect */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
                style={{
                    backgroundImage: 'radial-gradient(circle at center, #0891b2 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />

            <motion.svg
                width="100%"
                height="100%"
                viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
                animate={{
                    viewBox: `${-transform.x / transform.k} ${-transform.y / transform.k} ${dimensions.width / transform.k} ${dimensions.height / transform.k}`
                }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
            >
                {/* Portugal Coast */}
                <g className="filter drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]">
                    {portugalGeo.features.map((feature, i) => (
                        <path
                            key={i}
                            d={path(feature as any) || ""}
                            fill="#0f172a" // Dark fill
                            fillOpacity={0.8}
                            stroke="#22d3ee" // Cyan stroke
                            strokeWidth={1.5 / transform.k} // Scale stroke with zoom
                            className="transition-all duration-300 hover:fill-slate-900"
                        />
                    ))}
                </g>

                {/* Buoys */}
                {buoys.map((buoy) => {
                    const [x, y] = projection([buoy.lng, buoy.lat]) || [0, 0];
                    const isSelected = selectedBuoy?.id === buoy.id;

                    return (
                        <g
                            key={buoy.id}
                            transform={`translate(${x}, ${y})`}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleBuoyClick(buoy);
                            }}
                            className="cursor-pointer group"
                        >
                            {/* Pulse Effect */}
                            {buoy.status === 'active' && (
                                <circle
                                    r={20 / transform.k}
                                    fill="#22d3ee"
                                    fillOpacity={0.2}
                                    className="animate-ping"
                                />
                            )}

                            {/* Buoy Icon (Cone/Triangle shape) */}
                            <path
                                d={`M0,${-15 / transform.k} L${10 / transform.k},${10 / transform.k} L${-10 / transform.k},${10 / transform.k} Z`}
                                fill={isSelected ? "#fff" : (buoy.status === 'active' ? "#22d3ee" : "#64748b")}
                                stroke={isSelected ? "#22d3ee" : "none"}
                                strokeWidth={2 / transform.k}
                                className="transition-colors duration-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                            />

                            {/* Base Ring */}
                            <ellipse
                                cx="0"
                                cy={10 / transform.k}
                                rx={12 / transform.k}
                                ry={4 / transform.k}
                                fill="none"
                                stroke={buoy.status === 'active' ? "#22d3ee" : "#64748b"}
                                strokeWidth={1.5 / transform.k}
                                strokeOpacity={0.6}
                            />
                        </g>
                    );
                })}
            </motion.svg>

            {/* Popup Overlay */}
            <AnimatePresence>
                {selectedBuoy && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        className="absolute z-20"
                        style={{
                            left: '50%',
                            top: '50%',
                            transform: 'translate(-50%, -50%)', // Centered on screen for now, or could project coords
                            marginLeft: '150px' // Offset to right to not cover center? Or just center.
                        }}
                    >
                        <div className="relative">
                            <button
                                onClick={() => setSelectedBuoy(null)}
                                className="absolute -top-2 -right-2 z-30 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <GlassCard className="p-4 bg-slate-900/90 border-white/10 w-[300px] backdrop-blur-xl shadow-2xl">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{selectedBuoy.name}</h3>
                                        <div className="flex items-center gap-1 text-xs text-slate-400">
                                            <MapPin className="w-3 h-3" />
                                            {selectedBuoy.location}
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-mono mt-1">
                                            {selectedBuoy.lat.toFixed(4)}°N, {selectedBuoy.lng.toFixed(4)}°W
                                        </div>
                                    </div>
                                    <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${selectedBuoy.status === 'active' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700/50 text-slate-400'}`}>
                                        {selectedBuoy.status.toUpperCase()}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-2 mb-4">
                                    <div className="flex flex-col gap-1 p-2 rounded-lg bg-white/5">
                                        <div className="flex items-center gap-1 text-xs text-slate-400">
                                            <Battery className="w-3 h-3" /> Battery
                                        </div>
                                        <span className="text-sm font-bold text-white">{selectedBuoy.battery}%</span>
                                    </div>
                                </div>

                                <div className="border-t border-white/10 pt-3">
                                    <p className="text-xs text-slate-400 mb-2">OTA Update Available</p>
                                    <button className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors shadow-[0_0_15px_rgba(34,211,238,0.4)]">
                                        <Upload className="w-4 h-4" />
                                        Upload Code
                                    </button>
                                </div>
                            </GlassCard>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reset Zoom Button */}
            {selectedBuoy && (
                <button
                    onClick={() => setSelectedBuoy(null)}
                    className="absolute bottom-8 right-8 z-10 px-4 py-2 rounded-full bg-slate-900/80 border border-white/10 text-white text-sm font-medium hover:bg-slate-800 transition"
                >
                    Reset View
                </button>
            )}
        </div>
    );
}
