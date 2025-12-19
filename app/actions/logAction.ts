"use server";

interface LogInput {
    type: string;
    source: string;
    message: string;
}

export async function logAction(log: LogInput) {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/logs`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(log),
        });

        if (!response.ok) {
            console.error(`Failed to send log: ${response.statusText}`);
            return { success: false };
        }

        return { success: true };
    } catch (error) {
        console.error("Server Action logAction error:", error);
        return { success: false };
    }
}
