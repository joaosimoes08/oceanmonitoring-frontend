"use server";

export async function getAlerts() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        // In a real scenario, this would fetch from the API
        // const response = await fetch(`${backendUrl}/alerts`, {
        //     headers: {
        //         "Authorization": `Bearer ${bearerToken}`,
        //         "Content-Type": "application/json",
        //     },
        //     next: { revalidate: 60, tags: ['alerts'] },
        // });

        // if (!response.ok) {
        //     throw new Error(`Backend API error: ${response.statusText}`);
        // }

        // const data = await response.json();
        // return { success: true, data };

        // For now, return the mock data to match existing UI
        const MOCK_ALERTS = [
            {
                id: "1",
                severity: "critical",
                message: "Battery level critical (5%)",
                source: "Buoy-Alpha-01",
                timestamp: "2024-05-10 14:32:00",
                status: "active",
            },
            {
                id: "2",
                severity: "warning",
                message: "High wave height detected (4.2m)",
                source: "Buoy-Beta-04",
                timestamp: "2024-05-10 12:15:00",
                status: "active",
            },
            {
                id: "3",
                severity: "info",
                message: "Firmware update available",
                source: "System",
                timestamp: "2024-05-09 09:00:00",
                status: "active",
            },
            {
                id: "4",
                severity: "warning",
                message: "Connection unstable",
                source: "Buoy-Gamma-02",
                timestamp: "2024-05-08 18:45:00",
                status: "ignored",
            },
            {
                id: "6",
                severity: "critical",
                message: "GPS Signal Lost",
                source: "Buoy-Delta-01",
                timestamp: "2024-05-07 23:12:00",
                status: "active",
            }
        ];

        return { success: true, data: MOCK_ALERTS };

    } catch (error) {
        console.error("Server Action getAlerts error:", error);
        return { success: false, error: "Failed to fetch alerts" };
    }
}
