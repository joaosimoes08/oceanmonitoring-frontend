"use server";

import { AlertRule, SeverityLevel } from "@/components/alerts/AlertsConfiguration";
import { revalidateTag } from "next/cache";

interface AlertRuleDTO {
    id: string;
    name: string;
    target: string;
    threshold_value: string;
    threshold_unit: string;
    category: string;
    severity: string;
    created_at?: string;
}

const BACKEND_URL = process.env.BACKEND_API_URL || "http://localhost:3001/api/v1";
const BEARER_TOKEN = process.env.API_BEARER_TOKEN || "meow";

function getHeaders() {
    return {
        "Authorization": `Bearer ${BEARER_TOKEN}`,
        "Content-Type": "application/json",
    };
}

export async function getAlertRules(): Promise<{ success: boolean; data?: AlertRule[]; error?: string }> {
    try {
        const response = await fetch(`${BACKEND_URL}/alert-rules`, {
            method: "GET",
            headers: getHeaders(),
            next: {
                revalidate: 3600, // Cache for 1 hour
                tags: ['alert-rules']
            }
        });

        if (!response.ok) {
            console.error(`Failed to fetch alert rules: ${response.statusText}`);
            return { success: false, error: "Failed to fetch alert rules" };
        }

        const data: AlertRuleDTO[] = await response.json();

        const rules: AlertRule[] = data.map(dto => ({
            id: dto.id,
            name: dto.name,
            target: dto.target,
            thresholdValue: dto.threshold_value,
            thresholdUnit: dto.threshold_unit,
            category: dto.category,
            severity: dto.severity as SeverityLevel,
        }));

        return { success: true, data: rules };
    } catch (error) {
        console.error("Server Action getAlertRules error:", error);
        return { success: false, error: "Internal server error" };
    }
}

export async function upsertAlertRule(rule: Omit<AlertRule, "id"> & { id?: string }): Promise<{ success: boolean; data?: AlertRule; error?: string }> {
    try {
        // Map frontend camelCase to backend snake_case
        const payload = {
            id: rule.id, // Optional for create
            name: rule.name,
            target: rule.target,
            threshold_value: rule.thresholdValue,
            threshold_unit: rule.thresholdUnit,
            category: rule.category,
            severity: rule.severity,
        };

        const response = await fetch(`${BACKEND_URL}/alert-rules`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            console.error(`Failed to upsert alert rule: ${response.statusText}`);
            const errorText = await response.text();
            return { success: false, error: errorText || "Failed to save alert rule" };
        }

        const dto: AlertRuleDTO = await response.json();

        const savedRule: AlertRule = {
            id: dto.id,
            name: dto.name,
            target: dto.target,
            thresholdValue: dto.threshold_value,
            thresholdUnit: dto.threshold_unit,
            category: dto.category,
            severity: dto.severity as SeverityLevel,
        };

        revalidateTag('alert-rules', 'max');
        return { success: true, data: savedRule };
    } catch (error) {
        console.error("Server Action upsertAlertRule error:", error);
        return { success: false, error: "Internal server error" };
    }
}

export async function deleteAlertRule(id: string): Promise<{ success: boolean; error?: string }> {
    try {
        const response = await fetch(`${BACKEND_URL}/alert-rules/${id}`, {
            method: "DELETE",
            headers: getHeaders(),
        });

        if (!response.ok) {
            console.error(`Failed to delete alert rule: ${response.statusText}`);
            return { success: false, error: "Failed to delete alert rule" };
        }

        revalidateTag('alert-rules', 'max');
        return { success: true };
    } catch (error) {
        console.error("Server Action deleteAlertRule error:", error);
        return { success: false, error: "Internal server error" };
    }
}
