import { getBuoys } from "@/app/actions/getBuoys";
import { EnergyDashboard } from "@/components/energy/EnergyDashboard";

export default async function EnergyPage() {
    // Fetch units from the backend with caching enabled (via the server action configuration)
    const result = await getBuoys();

    // Process the result to get simple unit names
    // Fallback to default list if API fails or returns no data
    let units = ["Unit 01", "Unit 02", "Unit 03"];

    if (result.success && result.data && Array.isArray(result.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = result.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => buoy.name || buoy.id);
        }
    }

    return <EnergyDashboard units={units} />;
}
