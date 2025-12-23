import { getBuoys } from "@/app/actions/getBuoys";
import { WavesClient } from "@/components/waves/WavesClient";

export default async function WavesPage() {
    // Fetch units from the backend with caching enabled
    const result = await getBuoys();

    // Fallback to default list
    let units = [
        { id: "unit-01", name: "Unit 01", lat: 38.72, lng: -9.14 },
        { id: "unit-02", name: "Unit 02", lat: 41.15, lng: -8.61 },
        { id: "unit-03", name: "Unit 03", lat: 37.02, lng: -7.93 }
    ];

    if (result.success && result.data && Array.isArray(result.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = result.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => ({
                id: buoy.id || `buoy-${Math.random()}`,
                name: buoy.name || buoy.id,
                lat: typeof buoy.ref_latitude === 'string' ? parseFloat(buoy.ref_latitude.replace(',', '.')) : buoy.ref_latitude,
                lng: typeof buoy.ref_longitude === 'string' ? parseFloat(buoy.ref_longitude.replace(',', '.')) : buoy.ref_longitude,
            }));
        }
    }

    return <WavesClient units={units} />;
}
