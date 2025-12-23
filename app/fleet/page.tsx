import { getBuoys } from "@/app/actions/getBuoys";
import CustomFleetMap from "@/components/fleet/CustomFleetMap";
import SidebarStats from "@/components/fleet/SidebarStats";
import { Buoy } from "@/components/fleet/FleetMap";

import { getBuoyBattery } from "@/app/actions/getBuoyBattery";

export default async function FleetPage() {
    const buoyDataPromise = getBuoys();
    const batteryDataPromise = getBuoyBattery();

    const [buoyResult, batteryResult] = await Promise.all([buoyDataPromise, batteryDataPromise]);

    const { success, data } = buoyResult;
    const batteryMap = batteryResult.success && batteryResult.data ? batteryResult.data : {};

    // Map backend data to UI Buoy interface
    // Safe coordinate parser to handle "37,956" strings
    const parseCoordinate = (val: any, fallback: number) => {
        if (val === null || val === undefined) return fallback;
        if (typeof val === 'number') return val;
        const str = String(val).replace(',', '.');
        const parsed = parseFloat(str);
        return isNaN(parsed) ? fallback : parsed;
    };

    const buoys: Buoy[] = (success && Array.isArray(data))
        ? data.map((b: any, index: number) => {
            const refLat = parseCoordinate(b.ref_latitude, 38.7223);
            const refLng = parseCoordinate(b.ref_longitude, -9.1393);

            // Use last known position if available and non-zero, otherwise fallback to reference
            const lastLat = parseCoordinate(b.last_latitude, 0);
            const lastLng = parseCoordinate(b.last_longitude, 0);

            const hasLastPos = lastLat !== 0 && lastLng !== 0;
            const currentLat = hasLastPos ? lastLat : refLat;
            const currentLng = hasLastPos ? lastLng : refLng;

            // Calculate drift in "coordinates" (Euclidean distance in degrees)
            const driftDeg = Math.sqrt(
                Math.pow(currentLat - refLat, 2) +
                Math.pow(currentLng - refLng, 2)
            );

            return {
                id: b.id || `fallback-buoy-${index}`,
                name: b.name || "Unknown",
                lat: currentLat,
                lng: currentLng,
                location: "Atlantic Ocean", // Placeholder
                battery: batteryMap[b.id] ?? 0,
                signal: 85,
                status: (b.status?.toLowerCase() === 'active') ? 'active' : 'inactive',
                driftDistance: driftDeg, // Now storing coordinate difference
                isBreached: driftDeg > 0.002, // Example threshold for breach (approx 200m)
                refLat: refLat,
                refLng: refLng
            };
        })
        : [];

    return (
        <div className="flex flex-col gap-4 w-full h-[calc(100vh-40px)] min-h-[800px]">
            {/* Page Header */}
            <div className="flex items-center gap-3 px-4 md:px-0">
                <div>
                    <h1 className="text-2xl font-bold text-white">Fleet Map</h1>
                    <p className="text-slate-400 text-sm">Geospatial view of deployed units and status.</p>
                </div>
            </div>

            <div className="relative w-full flex-1 overflow-hidden rounded-3xl border border-white/5 bg-slate-950 flex flex-col md:block">

                {/* Map Container - Top on mobile (50vh), Full background on desktop */}
                <div className="relative w-full h-[50vh] md:absolute md:top-0 md:bottom-0 md:right-0 md:left-[150px] md:h-full z-0 order-1 md:order-none">
                    <CustomFleetMap buoys={buoys} />
                </div>

                {/* Sidebar Overlay - Bottom on mobile, Floating Left on desktop */}
                <div className="relative w-full p-4 md:absolute md:top-4 md:left-4 md:bottom-4 md:w-[300px] md:p-0 z-10 flex flex-col pointer-events-none order-2 md:order-none">
                    {/* Enable pointer events only for the sidebar content */}
                    <div className="pointer-events-auto h-full overflow-y-auto scrollbar-hide">
                        <SidebarStats buoys={buoys} />
                    </div>
                </div>



            </div>
        </div>
    );
}
