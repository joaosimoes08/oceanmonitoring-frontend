import { getBuoys } from "@/app/actions/getBuoys";
import { getWaveData } from "@/app/actions/getWaveData";
import { WavesClient } from "@/components/waves/WavesClient";

export default async function WavesPage() {
    // Fetch units and wave data from the backend
    const [buoysResult, waveDataResult] = await Promise.all([
        getBuoys(),
        getWaveData()
    ]);

    // Fallback to default list if buoy fetch fails
    let units = [
        { id: "unit-01", name: "Unit 01", lat: 38.72, lng: -9.14 },
        { id: "unit-02", name: "Unit 02", lat: 41.15, lng: -8.61 },
        { id: "unit-03", name: "Unit 03", lat: 37.02, lng: -7.93 }
    ];

    if (buoysResult.success && buoysResult.data && Array.isArray(buoysResult.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = buoysResult.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => ({
                id: buoy.id || `buoy-${Math.random()}`,
                name: buoy.name || buoy.id,
                lat: typeof buoy.ref_latitude === 'string' ? parseFloat(buoy.ref_latitude.replace(',', '.')) : buoy.ref_latitude,
                lng: typeof buoy.ref_longitude === 'string' ? parseFloat(buoy.ref_longitude.replace(',', '.')) : buoy.ref_longitude,
            }));
        }
    }

    const waveData = waveDataResult.success && waveDataResult.data ? waveDataResult.data : [];

    return <WavesClient units={units} waveData={waveData} />;
}

