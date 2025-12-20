"use server";

export async function getBuoyBattery() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/buoys`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            cache: "no-store", // Ensure real-time data
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data = await response.json();

        // Map to simple ID -> Battery object for easier O(1) lookups
        const batteryMap: Record<string, number> = {};
        if (Array.isArray(data)) {
            data.forEach((b: any) => {
                if (b.id) {
                    batteryMap[b.id] = b.Battery_Life ?? 0;
                }
            });
        }

        return { success: true, data: batteryMap };
    } catch (error) {
        console.error("Server Action getBuoyBattery error:", error);
        return { success: false, error: "Failed to fetch buoy battery data" };
    }
}
