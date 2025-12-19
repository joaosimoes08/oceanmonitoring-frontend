"use server";

export async function getWindSpeed(latitude: number, longitude: number) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=wind_speed_10m&forecast_days=1`;

        const response = await fetch(url, {
            next: { revalidate: 3600 } // Cache for 1 hour
        });

        if (!response.ok) {
            throw new Error(`Open-Meteo API error: ${response.statusText}`);
        }

        const data = await response.json();

        // Find current hour index
        const now = new Date();
        const currentHourIso = now.toISOString().slice(0, 13); // e.g. "2025-12-18T22"

        // The API returns times in ISO format but might be simple "YYYY-MM-DDTHH:00"
        // Let's find the best match
        const times = data.hourly.time as string[];
        const windSpeeds = data.hourly.wind_speed_10m as number[];

        const index = times.findIndex(t => t.startsWith(currentHourIso));

        if (index === -1) {
            // Fallback to last known if current hour not found (unlikely within forecast range)
            return { success: true, windSpeed: windSpeeds[windSpeeds.length - 1] };
        }

        return { success: true, windSpeed: windSpeeds[index] };
    } catch (error) {
        console.error("Server Action getWindSpeed error:", error);
        return { success: false, windSpeed: 0 }; // Default to 0 on error
    }
}
