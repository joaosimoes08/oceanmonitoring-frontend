"use server";

export interface Tide {
    id: string;
    buoyId: string;
    height: number;
    type: 'high' | 'low' | 'normal';
    timestamp: string;
}

interface TideDTO {
    id: string;
    buoy_id: string;
    height: number;
    type: string;
    timestamp: string;
}

export async function getTides() {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
    const bearerToken = process.env.API_BEARER_TOKEN || "meow";

    try {
        const response = await fetch(`${backendUrl}/tides`, {
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            next: { revalidate: 0, tags: ['tides'] },
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText} (${response.status})`);
        }

        const data: TideDTO[] = await response.json();

        const tides: Tide[] = data.map(dto => ({
            id: dto.id,
            buoyId: dto.buoy_id,
            height: dto.height,
            type: dto.type as 'high' | 'low' | 'normal',
            timestamp: dto.timestamp,
        }));

        return { success: true, data: tides };
    } catch (error) {
        console.error("Server Action getTides error:", error);
        return { success: false, error: "Failed to fetch tides" };
    }
}
