"use server";

import { logAction } from "./logAction";

export async function uploadFirmware(formData: FormData) {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const file = formData.get("file") as File;
        const version = formData.get("version") as string;
        const buoyId = formData.get("buoy_id") as string;
        const sha256 = formData.get("sha256") as string;

        if (!file || !version || !buoyId || !sha256) {
            return { success: false, error: "Missing required fields" };
        }

        // Create a new FormData to send to the backend
        // We reuse the incoming formData or reconstruct it to be safe
        const backendFormData = new FormData();
        backendFormData.append("file", file);
        backendFormData.append("version", version);
        backendFormData.append("buoy_id", buoyId);
        backendFormData.append("sha256", sha256);

        // Post to the backend API
        // Note: Content-Type header is NOT set manually for FormData, fetch handles it (including boundary)
        const response = await fetch(`${backendUrl}/firmware`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
            },
            body: backendFormData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Backend API Error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();

        await logAction({
            type: "USER_ACTION",
            source: "BuoyManagement",
            message: `Firmware v${version} uploaded for buoy ${buoyId}.`
        });

        return {
            success: true,
            data: data,
        };
    } catch (error: any) {
        console.error("Failed to upload firmware:", error);
        return { success: false, error: error.message || "Failed to upload firmware" };
    }
}
