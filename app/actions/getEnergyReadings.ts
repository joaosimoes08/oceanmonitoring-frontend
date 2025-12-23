"use server";

export interface EnergyReading {
    id: string;
    buoyId: string;
    electromagneticPower: number;
    piezoelectricPower: number;
    batteryLevel: number;
    consumption: number;
    recordedAt: string;
}

interface EnergyReadingDTO {
    id: string;
    buoy_id: string;
    electromagnetic_power: number;
    piezoelectric_power: number;
    battery_level: number;
    consumption: number;
    recorded_at: string;
}

export async function getEnergyReadings() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/energy_readings`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 0, tags: ['energy_readings'] }, // No cache for readings usually
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data: EnergyReadingDTO[] = await response.json();

        const readings: EnergyReading[] = data.map(dto => ({
            id: dto.id,
            buoyId: dto.buoy_id,
            electromagneticPower: dto.electromagnetic_power,
            piezoelectricPower: dto.piezoelectric_power,
            batteryLevel: dto.battery_level,
            consumption: dto.consumption,
            recordedAt: dto.recorded_at,
        }));

        return { success: true, data: readings };
    } catch (error) {
        console.error("Server Action getEnergyReadings error:", error);
        return { success: false, error: "Failed to fetch energy readings" };
    }
}
