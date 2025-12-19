"use server";

export async function getUsers() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/users`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            // Ensure data isn't aggressively cached if it needs to be fresh, or configure revalidation
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error("Server Action getUsers error:", error);
        return { success: false, error: "Failed to fetch users" };
    }
}
