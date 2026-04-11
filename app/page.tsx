import { getBuoys } from "@/app/actions/getBuoys";
import { getWindSpeed } from "@/app/actions/getWindSpeed";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getEnergyReadings } from "@/app/actions/getEnergyReadings";
import { getTideForecast } from "@/app/actions/getTideForecast";

export default async function DashboardPage() {
    // Fetch units from the backend with caching enabled
    const result = await getBuoys();
    const energyResult = await getEnergyReadings();

    // Fallback to default list
    let activeBuoys: any[] = [];
    let unitWindSpeeds: Record<string, number> = {};
    let unitTideData: Record<string, any> = {};

    if (result.success && result.data && Array.isArray(result.data)) {
        // Filter for only active units (case-insensitive)
        activeBuoys = result.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            // Fetch wind speed and tide data for ALL active buoys in parallel
            await Promise.all(activeBuoys.map(async (buoy: any) => {
                const name = buoy.name || buoy.id;

                const [windResult, tideResult] = await Promise.all([
                    getWindSpeed(buoy.ref_latitude, buoy.ref_longitude),
                    getTideForecast(buoy.ref_latitude, buoy.ref_longitude)
                ]);

                if (windResult.success) {
                    unitWindSpeeds[name] = windResult.windSpeed ?? 0;
                }

                if (tideResult.success) {
                    unitTideData[name] = tideResult.tideData;
                }
            }));
        }
    }

    const energyReadings = energyResult.success ? energyResult.data : [];

    return (
        <DashboardClient 
            buoys={activeBuoys} 
            unitWindSpeeds={unitWindSpeeds} 
            unitTideData={unitTideData} 
            energyReadings={energyReadings || []}
        />
    );
}