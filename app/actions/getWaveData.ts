"use server";

export interface WaveData {
    id: string;
    buoyId: string;
    significantWaveHeight: number;
    wavePeriod: number;
    measuredAt: string;
}

interface WaveDataDTO {
    id: string;
    buoy_id: string;
    significant_wave_height: number;
    wave_period: number;
    measured_at: string;
}

export async function getWaveData() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/wave_data`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 0, tags: ['wave_data'] },
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data: WaveDataDTO[] = await response.json();

        const waveData: WaveData[] = data.map(dto => ({
            id: dto.id,
            buoyId: dto.buoy_id,
            significantWaveHeight: dto.significant_wave_height,
            wavePeriod: dto.wave_period,
            measuredAt: dto.measured_at,
        }));

        return { success: true, data: waveData };
    } catch (error) {
        console.error("Server Action getWaveData error:", error);
        return { success: false, error: "Failed to fetch wave data" };
    }
}
