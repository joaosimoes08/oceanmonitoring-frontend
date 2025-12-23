"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import * as d3 from "d3-geo";
import { GlassCard } from "@/components/ui/glass-card";
import { Upload, Wifi, Battery, MapPin, X, FileCode } from "lucide-react";
import { portugalGeo } from "./portugalGeo";
import { Buoy } from "./FleetMap"; // Re-using Buoy interface
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { uploadFirmware } from "@/app/actions/uploadFirmware";
import { toast } from "sonner";

interface CustomFleetMapProps {
    buoys: Buoy[];
    onBuoySelect?: (buoy: Buoy) => void;
}

export default function CustomFleetMap({ buoys, onBuoySelect }: CustomFleetMapProps) {
    const [selectedBuoy, setSelectedBuoy] = useState<Buoy | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

    // Upload State
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [firmwareVersion, setFirmwareVersion] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const openUploadDialog = () => {
        if (!selectedBuoy) return;
        setSelectedFile(null);
        setFirmwareVersion("");
        setIsUploadOpen(true);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith(".bin")) {
            toast.error("Invalid file format. Please upload a .bin file.");
            return;
        }
        setSelectedFile(file);
    };

    const calculateSHA256 = async (file: File): Promise<string> => {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
        return hashHex;
    };

    const handleUploadSubmit = async () => {
        if (!selectedFile || !firmwareVersion || !selectedBuoy) {
            toast.error("Please select a file and enter a version.");
            return;
        }

        setIsUploading(true);
        try {
            // 1. Calculate SHA256
            const sha256 = await calculateSHA256(selectedFile);

            // 2. Prepare FormData
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("version", firmwareVersion);
            formData.append("buoy_id", selectedBuoy.id);
            formData.append("sha256", sha256);

            // 3. Call Server Action
            const result = await uploadFirmware(formData);

            if (result.success) {
                toast.success(`Firmware uploaded for ${selectedBuoy.name}!`);
                setIsUploadOpen(false);
            } else {
                toast.error(result.error || "Upload failed");
            }
        } catch (error) {
            toast.error("An error occurred during upload.");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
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

                    // Determine Color based on drift
                    const drift = buoy.driftDistance || 0;
                    let buoyColor = "#64748b"; // Inactive slate
                    let pulseColor = "#22d3ee";

                    if (buoy.status === 'active') {
                        if (buoy.isBreached || drift > 0.001) {
                            buoyColor = "#ef4444"; // Red
                            pulseColor = "#ef4444";
                        } else if (drift > 0.0005) {
                            buoyColor = "#facc15"; // Yellow
                            pulseColor = "#facc15";
                        } else {
                            buoyColor = "#22d3ee"; // Cyan
                            pulseColor = "#22d3ee";
                        }
                    }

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
                                    fill={pulseColor}
                                    fillOpacity={0.2}
                                    className="animate-ping"
                                />
                            )}

                            {/* Buoy Icon (Cone/Triangle shape) */}
                            <path
                                d={`M0,${-15 / transform.k} L${10 / transform.k},${10 / transform.k} L${-10 / transform.k},${10 / transform.k} Z`}
                                fill={isSelected ? "#fff" : buoyColor}
                                stroke={isSelected ? pulseColor : "none"}
                                strokeWidth={2 / transform.k}
                                className="transition-colors duration-300 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                            />

                            {/* Base Ring */}
                            <ellipse
                                cx="0"
                                cy={10 / transform.k}
                                rx={12 / transform.k}
                                ry={4 / transform.k}
                                fill="none"
                                stroke={buoyColor}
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
                                        {((selectedBuoy.driftDistance || 0) > 0.001 || selectedBuoy.isBreached) ? (
                                            <div className="mt-1 flex flex-col gap-1">
                                                <div className="text-[10px] text-slate-500 font-mono">
                                                    Ref: {selectedBuoy.refLat?.toFixed(4)}°N, {selectedBuoy.refLng?.toFixed(4)}°W
                                                </div>
                                                <div className="text-[10px] text-red-500 font-mono font-bold">
                                                    Cur: {selectedBuoy.lat.toFixed(4)}°N, {selectedBuoy.lng.toFixed(4)}°W
                                                </div>
                                                <span className="text-[10px] text-red-400 font-bold uppercase tracking-wide">
                                                    Far from reference
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="text-[10px] text-slate-500 font-mono mt-1">
                                                {selectedBuoy.lat.toFixed(4)}°N, {selectedBuoy.lng.toFixed(4)}°W
                                            </div>
                                        )}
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
                                    <button
                                        onClick={openUploadDialog}
                                        className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                                    >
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

            {/* Upload Dialog */}
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Update Firmware: {selectedBuoy?.name}</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Upload a new .bin firmware file and specify the version.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        {/* Version Input */}
                        <div className="grid gap-2">
                            <Label htmlFor="fw-version-map" className="text-slate-300">Firmware Version</Label>
                            <Input
                                id="fw-version-map"
                                value={firmwareVersion}
                                onChange={(e) => setFirmwareVersion(e.target.value)}
                                placeholder="e.g., 2.2.0"
                                className="bg-slate-950 border-slate-800 text-white"
                            />
                        </div>

                        {/* File Upload Area */}
                        <div className="border border-cyan-500/20 bg-cyan-500/5 p-4 rounded-lg">
                            <h4 className="flex items-center gap-2 text-cyan-400 text-sm font-semibold mb-3">
                                <FileCode className="w-4 h-4" /> Firmware File (.bin)
                            </h4>

                            <div className="flex flex-col gap-2">
                                <input
                                    type="file"
                                    accept=".bin"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    id="firmware-upload-map"
                                />
                                <div
                                    className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer ${selectedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:bg-slate-800/50'}`}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {selectedFile ? (
                                        <>
                                            <FileCode className="w-8 h-8 text-emerald-500 mb-2" />
                                            <span className="text-sm text-emerald-400 font-medium">{selectedFile.name}</span>
                                            <span className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-8 h-8 text-slate-500 mb-2" />
                                            <span className="text-sm text-slate-400">Click to select file</span>
                                            <span className="text-xs text-slate-600 mt-1">Maximum size: 4MB</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsUploadOpen(false)} className="text-slate-400" disabled={isUploading}>Cancel</Button>
                        <Button
                            onClick={handleUploadSubmit}
                            className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold"
                            disabled={isUploading || !selectedFile || !firmwareVersion}
                        >
                            {isUploading ? "Uploading..." : "Upload & Flash"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
