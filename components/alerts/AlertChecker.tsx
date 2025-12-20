"use client";

import { useEffect, useRef } from "react";
import { getAlertRules } from "@/app/actions/alertRulesActions";
import { getBuoyBattery } from "@/app/actions/getBuoyBattery";
import { getBuoys } from "@/app/actions/getBuoys";
import { getAlerts, upsertAlert, Alert, AlertSeverity } from "@/app/actions/getAlerts";
import { toast } from "sonner";
import { AlertTriangle, BatteryWarning, CheckCircle } from "lucide-react";

export function AlertChecker() {
    const hasChecked = useRef(false);

    useEffect(() => {
        if (hasChecked.current) return;
        hasChecked.current = true;

        const checkAlerts = async () => {
            try {
                // Fetch all necessary data
                const [rulesRes, buoysRes, batteryRes, alertsRes] = await Promise.all([
                    getAlertRules(),
                    getBuoys(),
                    getBuoyBattery(),
                    getAlerts()
                ]);

                if (!rulesRes.success || !buoysRes.success || !batteryRes.success || !alertsRes.success) {
                    console.error("Failed to fetch data for alert verification");
                    return;
                }

                const rules = rulesRes.data || [];
                const buoys = buoysRes.data || [];
                const batteryMap = batteryRes.data || {};
                const existingAlerts = alertsRes.data || [];

                // Filter for Battery Level rules
                const batteryRules = rules.filter(r => r.target === "Battery Level");
                if (batteryRules.length === 0) return;

                // Sort rules by severity (Critical first) so we prioritize critical alerts
                batteryRules.sort((a, b) => {
                    const priority = { critical: 3, warning: 2, info: 1 };
                    return (priority[b.severity as keyof typeof priority] || 0) - (priority[a.severity as keyof typeof priority] || 0);
                });

                for (const buoy of buoys) {
                    const batteryLevel = batteryMap[buoy.id] ?? 0;

                    // Find if there's an existing battery alert for this buoy
                    // We check for any alert linked to this buoy that contains "Battery level" in the message
                    // This creates a "singleton" battery alert per buoy to avoid spamming multiple alerts for different thresholds
                    const existingAlert = existingAlerts.find(a =>
                        a.buoyId === buoy.id &&
                        a.message.toLowerCase().includes("battery level") &&
                        a.status !== 'resolved'
                    );

                    let violationRule = null;

                    // Find the highest severity rule violated
                    for (const rule of batteryRules) {
                        const threshold = parseFloat(rule.thresholdValue);
                        if (!isNaN(threshold) && batteryLevel <= threshold) {
                            violationRule = rule;
                            break; // Stop at highest priority violation
                        }
                    }

                    if (violationRule) {
                        // VIOLATION DETECTED
                        const message = `Battery level is ${batteryLevel}% (Threshold: ${violationRule.thresholdValue}%)`;

                        if (!existingAlert) {
                            // CREATE NEW ALERT
                            const newAlert = await upsertAlert({
                                buoyId: buoy.id,
                                severity: violationRule.severity as AlertSeverity,
                                message: message,
                                source: buoy.name,
                                status: 'active',
                                timestamp: new Date().toISOString()
                            });

                            if (newAlert.success) {
                                stateChanged = true;
                            }
                        } else {
                            // EXISTING ALERT
                            if (existingAlert.status === 'active') {
                                // Update severity/message if changed, or just notify
                                // We always notify on load if active, as requested
                                // We always notify on load if active, as requested
                                // BUT user requested to remove the "white" notification which duplicates the "red" GlobalAlerts
                                // So we will comment this out for existing alerts
                                /*
                                toast(message, {
                                    description: `Buoy: ${buoy.name} (Active Alert)`,
                                    duration: 5000,
                                });
                                */

                                // Optionally update the message if percentage changed
                                if (existingAlert.message !== message || existingAlert.severity !== violationRule.severity) {
                                    await upsertAlert({
                                        id: existingAlert.id,
                                        message: message,
                                        severity: violationRule.severity as AlertSeverity,
                                        timestamp: new Date().toISOString()
                                    });
                                }
                            }
                            // If status is 'ignored', we do nothing (suppress notification)
                        }

                    } else {
                        // NO VIOLATION (RECOVERY)
                        if (existingAlert) {
                            // Resolve the existing alert
                            await upsertAlert({
                                id: existingAlert.id,
                                status: 'resolved',
                                message: `Battery recovered to ${batteryLevel}%`,
                                timestamp: new Date().toISOString()
                            });

                            toast(`Battery Resolved: ${buoy.name}`, {
                                description: `Level is now ${batteryLevel}%`,
                                duration: 4000,
                                icon: <CheckCircle className="text-green-500" />
                            });
                        }
                    }
                }
            } catch (error) {
                console.error("Error in AlertChecker:", error);
            }
        };

        checkAlerts();
    }, []);

    return null;
}
