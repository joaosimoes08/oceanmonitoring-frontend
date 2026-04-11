import { getBuoys } from "@/app/actions/getBuoys";
import { getEnergyReadings } from "@/app/actions/getEnergyReadings";
import { EnergyDashboard } from "@/components/energy/EnergyDashboard";

export default async function EnergyPage() {
    // Fetch units and readings from the backend
    const [buoysResult, readingsResult] = await Promise.all([
        getBuoys(),
        getEnergyReadings()
    ]);

    // Process the result to get simple unit names
    // Fallback to default list if API fails or returns no data
    let units = [{ id: "unit-01", name: "Unit 01" }, { id: "unit-02", name: "Unit 02" }];

    if (buoysResult.success && buoysResult.data && Array.isArray(buoysResult.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = buoysResult.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => ({
                id: buoy.id,
                name: buoy.name || buoy.id
            }));
        }
    }

    const readings = readingsResult.success && readingsResult.data ? readingsResult.data : [];

    return <EnergyDashboard units={units} readings={readings} />;
}
