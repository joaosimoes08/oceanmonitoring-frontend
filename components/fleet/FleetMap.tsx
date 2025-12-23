"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { GlassCard } from "@/components/ui/glass-card";
import { Upload, Wifi, Battery, MapPin } from "lucide-react";

// Fix for default Leaflet icons in Next.js
const iconUrl = "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png";
const iconRetinaUrl = "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png";
const shadowUrl = "https://unpkg.com/leaflet@1.9.3/dist/images/marker-shadow.png";

// Custom Icon for Buoys (Cyan/Blue theme)
const createBuoyIcon = (isActive: boolean) => new L.Icon({
    iconUrl: isActive ? iconUrl : iconUrl, // We could use a different colored icon here
    iconRetinaUrl: isActive ? iconRetinaUrl : iconRetinaUrl,
    shadowUrl: shadowUrl,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
    className: isActive ? "hue-rotate-180 brightness-150" : "grayscale opacity-50" // CSS filter for color
});

export interface Buoy {
    id: string;
    name: string;
    lat: number;
    lng: number;
    location: string;
    battery: number;
    signal: number;
    status: 'active' | 'inactive';
    driftDistance?: number;
    isBreached?: boolean;
    refLat?: number;
    refLng?: number;
}

const buoys: Buoy[] = [
    { id: "01", name: "Unit 01", lat: 38.7223, lng: -9.1393, location: "Lisbon Coast", battery: 85, signal: 93, status: 'active' },
    { id: "02", name: "Unit 02", lat: 41.1579, lng: -8.6291, location: "Porto Coast", battery: 70, signal: 88, status: 'active' },
    { id: "03", name: "Unit 03", lat: 37.0194, lng: -7.9304, location: "Algarve (Faro)", battery: 95, signal: 98, status: 'active' },
    { id: "04", name: "Unit 04", lat: 39.6000, lng: -9.0700, location: "Nazaré Canyon", battery: 45, signal: 72, status: 'inactive' },
    { id: "05", name: "Unit 05", lat: 37.9500, lng: -8.8600, location: "Sines", battery: 90, signal: 91, status: 'active' },
];

// Component to handle zooming to buoy
function ZoomHandler({ selectedBuoy }: { selectedBuoy: Buoy | null }) {
    const map = useMap();
    useEffect(() => {
        if (selectedBuoy) {
            map.flyTo([selectedBuoy.lat, selectedBuoy.lng], 12, {
                duration: 1.5
            });
        }
    }, [selectedBuoy, map]);
    return null;
}

export default function FleetMap({ onBuoySelect }: { onBuoySelect?: (buoy: Buoy) => void }) {
    const [selectedBuoy, setSelectedBuoy] = useState<Buoy | null>(null);

    const handleBuoyClick = (buoy: Buoy) => {
        setSelectedBuoy(buoy);
        if (onBuoySelect) onBuoySelect(buoy);
    };

    return (
        <div className="w-full h-full rounded-3xl overflow-hidden relative z-0">
            <MapContainer
                center={[39.5, -8.0]}
                zoom={7}
                scrollWheelZoom={true}
                className="w-full h-full bg-slate-950"
                zoomControl={false}
            >
                {/* Dark Matter Tile Layer for Glassmorphism look */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                <ZoomHandler selectedBuoy={selectedBuoy} />

                {buoys.map((buoy) => (
                    <Marker
                        key={buoy.id}
                        position={[buoy.lat, buoy.lng]}
                        icon={createBuoyIcon(buoy.status === 'active')}
                        eventHandlers={{
                            click: () => handleBuoyClick(buoy),
                        }}
                    >
                        <Popup className="glass-popup" closeButton={false}>
                            <div className="p-0 min-w-[250px]">
                                <GlassCard className="p-4 bg-slate-900/90 border-white/10">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-lg font-bold text-white">{buoy.name}</h3>
                                            <div className="flex items-center gap-1 text-xs text-slate-400">
                                                <MapPin className="w-3 h-3" />
                                                {buoy.location}
                                            </div>
                                        </div>
                                        <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${buoy.status === 'active' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700/50 text-slate-400'}`}>
                                            {buoy.status.toUpperCase()}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-2 mb-4">
                                        <div className="flex flex-col gap-1 p-2 rounded-lg bg-white/5">
                                            <div className="flex items-center gap-1 text-xs text-slate-400">
                                                <Battery className="w-3 h-3" /> Battery
                                            </div>
                                            <span className="text-sm font-bold text-white">{buoy.battery}%</span>
                                        </div>
                                    </div>

                                    <div className="border-t border-white/10 pt-3">
                                        <p className="text-xs text-slate-400 mb-2">OTA Update Available</p>
                                        <button className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors">
                                            <Upload className="w-4 h-4" />
                                            Upload Code
                                        </button>
                                    </div>
                                </GlassCard>
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* Custom CSS for Popup to remove default styles */}
            <style jsx global>{`
                .leaflet-popup-content-wrapper {
                    background: transparent;
                    box-shadow: none;
                    padding: 0;
                }
                .leaflet-popup-tip {
                    background: rgba(15, 23, 42, 0.9);
                }
            `}</style>
        </div>
    );
}
