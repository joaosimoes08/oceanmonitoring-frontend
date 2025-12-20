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
    // IF fetch fails, fallback to empty array or minimal structure
    const buoys: Buoy[] = (success && Array.isArray(data))
        ? data.map((b: any) => ({
            id: b.id || Math.random().toString(),
            name: b.name || "Unknown",
            lat: b.ref_latitude || 38.7223,
            lng: b.ref_longitude || -9.1393,
            location: "Atlantic Ocean", // Placeholder as backend doesn't store this yet
            battery: batteryMap[b.id] ?? 0,
            signal: Math.floor(Math.random() * 40) + 60, // Mock 60-100%
            status: (b.status?.toLowerCase() === 'active') ? 'active' : 'inactive',
            driftDistance: Math.floor(Math.random() * 20), // Mock
            isBreached: false
        }))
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
