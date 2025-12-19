import { getBuoys } from "@/app/actions/getBuoys";
import { WavesClient } from "@/components/waves/WavesClient";

export default async function WavesPage() {
    // Fetch units from the backend with caching enabled
    const result = await getBuoys();

    // Fallback to default list
    let units = ["Unit 01", "Unit 02", "Unit 03"];

    if (result.success && result.data && Array.isArray(result.data)) {
        // Filter for only active units (case-insensitive)
        const activeBuoys = result.data.filter((buoy: any) => buoy.status?.toLowerCase() === 'active');

        if (activeBuoys.length > 0) {
            units = activeBuoys.map((buoy: any) => buoy.name || buoy.id);
        }
    }

    return <WavesClient units={units} />;
}
