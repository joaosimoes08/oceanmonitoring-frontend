"use server";

export async function getBuoys() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/buoys`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 3600, tags: ['buoys'] },
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error("Server Action getBuoys error:", error);
        return { success: false, error: "Failed to fetch buoys" };
    }
}
