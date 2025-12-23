"use server";

export async function getTideForecast(latitude: number, longitude: number) {
    try {
        const response = await fetch(
            `https://marine-api.open-meteo.com/v1/marine?latitude=${latitude}&longitude=${longitude}&hourly=sea_level_height_msl&forecast_days=1`,
            {
                next: { revalidate: 3600 }, // Cache for 1 hour
            }
        );

        if (!response.ok) {
            throw new Error(`Open-Meteo API Error: ${response.statusText}`);
        }

        const data = await response.json();

        // Return structured data
        return {
            success: true,
            tideData: data.hourly, // Contains { time: string[], sea_level_height_msl: (number | null)[] }
        };
    } catch (error) {
        console.error("Failed to fetch tide forecast:", error);
        return { success: false, error: "Failed to fetch tide data" };
    }
}
