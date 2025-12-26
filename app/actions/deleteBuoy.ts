"use server";

import { revalidateTag } from "next/cache";
import { logAction } from "./logAction";

export async function deleteBuoy(id: string, name: string) {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/buoys`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ id, name }),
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
            message: `Buoy ${name} (${id}) deleted.`
        });

        return { success: true, data };
    } catch (error) {
        console.error("Server Action deleteBuoy error:", error);
        return { success: false, error: "Failed to delete buoy" };
    }
}
