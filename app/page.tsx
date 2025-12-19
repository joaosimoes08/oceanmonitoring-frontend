import { getBuoys } from "@/app/actions/getBuoys";
import { getWindSpeed } from "@/app/actions/getWindSpeed";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export default async function DashboardPage() {
    // Fetch units from the backend with caching enabled
    const result = await getBuoys();

    // Fallback to default list
    // Fallback to default list
    let units = ["Unit 01", "Unit 02", "Unit 03"];
    let unitWindSpeeds: Record<string, number> = {};

    if (result.success && result.data && Array.isArray(result.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = result.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => buoy.name || buoy.id);

            // Fetch wind speed for ALL active buoys in parallel
            await Promise.all(activeBuoys.map(async (buoy: any) => {
                const name = buoy.name || buoy.id;
                const windResult = await getWindSpeed(buoy.ref_latitude, buoy.ref_longitude);
                if (windResult.success) {
                    unitWindSpeeds[name] = windResult.windSpeed ?? 0;
                }
            }));
        }
    }

    return <DashboardClient units={units} unitWindSpeeds={unitWindSpeeds} />;
}