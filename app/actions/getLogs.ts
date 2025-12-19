"use server";

export async function getLogs() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/logs`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 300, tags: ['logs'] }, // Cache for 5 minutes
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error("Server Action getLogs error:", error);
        return { success: false, error: "Failed to fetch logs" };
    }
}
