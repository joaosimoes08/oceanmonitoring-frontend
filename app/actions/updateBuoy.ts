"use server";

import { revalidateTag } from "next/cache";
import { logAction } from "./logAction";

interface Buoy {
    name: string;
    description: string | null;
    status: string;
    ref_latitude: number;
    ref_longitude: number;
}

export async function updateBuoy(buoy: Buoy) {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/buoys`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(buoy),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Backend API error: ${response.statusText} (${response.status}) - ${errorText}`);
        }

        const data = await response.json();
        revalidateTag('buoys', 'max');

        await logAction({
            type: "USER_ACTION",
            source: "BuoyManagement",
            message: `Buoy ${buoy.name} updated.`
        });

        return { success: true, data };
    } catch (error) {
        console.error("Server Action updateBuoy error:", error);
        return { success: false, error: "Failed to update buoy" };
    }
}
