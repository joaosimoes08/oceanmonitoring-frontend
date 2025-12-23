"use server";

export async function getWaveForecast(latitude: number, longitude: number) {
    try {
        // Fetch wave height for today + 7 days (total 8 days to be safe with timezones)
        const response = await fetch(
            `https://marine-api.open-meteo.com/v1/marine?latitude=${latitude}&longitude=${longitude}&hourly=wave_height&forecast_days=8`,
            {
                next: { revalidate: 86400 }, // Cache for 24 hours (1 day)
            }
        );

        if (!response.ok) {
            throw new Error(`Open-Meteo API Error: ${response.statusText}`);
        }

        const data = await response.json();

        // Group data by date (YYYY-MM-DD)
        // input: time: ["2023-10-27T00:00", ...], wave_height: [1.2, ...]
        const groupedData: Record<string, number[]> = {};

        if (data.hourly && data.hourly.time && data.hourly.wave_height) {
            data.hourly.time.forEach((t: string, index: number) => {
                const dateStr = t.slice(0, 10); // Extract YYYY-MM-DD
                const height = data.hourly.wave_height[index];

                if (!groupedData[dateStr]) {
                    groupedData[dateStr] = [];
                }
                groupedData[dateStr].push(height ?? 0);
            });
        }

        return {
            success: true,
            forecast: groupedData,
        };
    } catch (error) {
        console.error("Failed to fetch wave forecast:", error);
        return { success: false, error: "Failed to fetch wave data" };
    }
}
