"use server";

export async function updateUserRole(userId: string, newRole: string) {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/users`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ userId, newRole }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Backend API error: ${response.statusText} (${response.status}) - ${errorText}`);
        }

        const data = await response.json();
        return { success: true, data };
    } catch (error) {
        console.error("Server Action updateUserRole error:", error);
        return { success: false, error: "Failed to update user role" };
    }
}
