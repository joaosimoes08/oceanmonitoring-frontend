"use server";

import { revalidateTag } from "next/cache";

export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertStatus = 'active' | 'ignored' | 'resolved';

export interface Alert {
    id: string;
    buoyId?: string | null;
    severity: AlertSeverity;
    message: string;
    source: string;
    timestamp: string;
    status: AlertStatus;
    createdAt?: string;
}

interface AlertDTO {
    id: string;
    buoy_id?: string | null;
    severity: string;
    message: string;
    source: string;
    timestamp: string;
    status: string;
    created_at?: string;
}

const BACKEND_URL = process.env.BACKEND_API_URL;
const BEARER_TOKEN = process.env.API_BEARER_TOKEN;

function getHeaders() {
    return {
        "Authorization": `Bearer ${BEARER_TOKEN}`,
        "Content-Type": "application/json",
    };
}

export async function getAlerts() {
    try {
        if (!BACKEND_URL) {
            console.warn("BACKEND_API_URL is undefined. Skipping alert fetch.");
            return { success: true, data: [] };
        }

        const response = await fetch(`${BACKEND_URL}/alerts`, {
            headers: getHeaders(),
            cache: "no-store",
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.statusText}`);
        }

        const data: AlertDTO[] = await response.json();

        const alerts: Alert[] = data.map(dto => ({
            id: dto.id,
            buoyId: dto.buoy_id,
            severity: dto.severity as AlertSeverity,
            message: dto.message,
            source: dto.source,
            timestamp: dto.timestamp,
            status: dto.status as AlertStatus,
            createdAt: dto.created_at
        }));

        return { success: true, data: alerts };

    } catch (error) {
        console.error("Server Action getAlerts error:", error);
        return { success: false, error: "Failed to fetch alerts" };
    }
}

export async function upsertAlert(alert: Partial<Alert> & { message?: string, severity?: AlertSeverity, source?: string }) {
    try {
        // Map to snake_case for backend
        const payload = {
            id: alert.id,
            buoy_id: alert.buoyId,
            severity: alert.severity,
            message: alert.message,
            source: alert.source,
            timestamp: alert.timestamp,
            status: alert.status
        };

        const response = await fetch(`${BACKEND_URL}/alerts`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Backend API error: ${response.statusText} - ${errorText}`);
        }

        revalidateTag('alerts', 'max');
        const data = await response.json();

        return { success: true, data };

    } catch (error) {
        console.error("Server Action upsertAlert error:", error);
        return { success: false, error: "Failed to save alert" };
    }
}
