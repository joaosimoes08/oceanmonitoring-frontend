"use client";

import { useEffect, useRef } from "react";
import { getAlertRules } from "@/app/actions/alertRulesActions";
import { getBuoyBattery } from "@/app/actions/getBuoyBattery";
import { getBuoys } from "@/app/actions/getBuoys";
import { getAlerts, upsertAlert, Alert, AlertSeverity } from "@/app/actions/getAlerts";
import { useRouter } from "next/navigation";

export function AlertChecker() {
    const hasChecked = useRef(false);
    const router = useRouter();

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

                // Helper to refresh server components (GlobalAlerts)
                const notifyChange = () => {
                    router.refresh();
                };

                for (const buoy of buoys) {
                    // --- BATTERY CHECKS ---
                    const batteryLevel = batteryMap[buoy.id] ?? 0;

                    const existingBatteryAlert = existingAlerts.find(a =>
                        a.buoyId === buoy.id &&
                        a.message.toLowerCase().includes("battery level") &&
                        a.status !== 'resolved'
                    );

                    let batteryViolationRule = null;
                    for (const rule of batteryRules) {
                        const threshold = parseFloat(rule.thresholdValue);
                        if (!isNaN(threshold) && batteryLevel <= threshold) {
                            batteryViolationRule = rule;
                            break;
                        }
                    }

                    if (batteryViolationRule) {
                        const message = `Battery level is ${batteryLevel}% (Threshold: ${batteryViolationRule.thresholdValue}%)`;
                        if (!existingBatteryAlert) {
                            await upsertAlert({
                                buoyId: buoy.id,
                                severity: batteryViolationRule.severity as AlertSeverity,
                                message: message,
                                source: buoy.name,
                                status: 'active',
                                timestamp: new Date().toISOString()
                            });
                            notifyChange();
                        } else if (existingBatteryAlert.status === 'active') {
                            if (existingBatteryAlert.message !== message || existingBatteryAlert.severity !== batteryViolationRule.severity) {
                                await upsertAlert({
                                    id: existingBatteryAlert.id,
                                    message: message,
                                    severity: batteryViolationRule.severity as AlertSeverity,
                                    timestamp: new Date().toISOString()
                                });
                                notifyChange();
                            }
                        }
                    } else {
                        if (existingBatteryAlert) {
                            await upsertAlert({
                                id: existingBatteryAlert.id,
                                status: 'resolved',
                                message: `Battery recovered to ${batteryLevel}%`,
                                timestamp: new Date().toISOString()
                            });
                            notifyChange();
                        }
                    }

                    // --- DRIFT CHECKS ---
                    // "GPS Location" rules
                    const driftRules = rules.filter(r => r.target === "GPS Location");
                    // Sort by severity (Critical first)
                    driftRules.sort((a, b) => {
                        const priority = { critical: 3, warning: 2, info: 1 };
                        return (priority[b.severity as keyof typeof priority] || 0) - (priority[a.severity as keyof typeof priority] || 0);
                    });

                    if (driftRules.length > 0) {
                        // Map DB fields to local variables for clarity
                        // The user specified DB columns: last_latitude, last_longitude, ref_latitude, ref_longitude
                        const lat = (buoy as any).last_latitude ?? buoy.lat;
                        const lng = (buoy as any).last_longitude ?? buoy.lng;
                        const refLat = (buoy as any).ref_latitude ?? buoy.refLat;
                        const refLng = (buoy as any).ref_longitude ?? buoy.refLng;

                        if (lat != null && lng != null && refLat != null && refLng != null) {
                            // Calculate Euclidean distance in degrees
                            const latDiff = lat - refLat;
                            const lngDiff = lng - refLng;
                            const drift = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);

                            const existingDriftAlert = existingAlerts.find(a =>
                                a.buoyId === buoy.id &&
                                a.message.toLowerCase().includes("drift") &&
                                a.status !== 'resolved'
                            );

                            let driftViolationRule = null;
                            for (const rule of driftRules) {
                                const threshold = parseFloat(rule.thresholdValue);
                                if (!isNaN(threshold) && drift >= threshold) {
                                    driftViolationRule = rule;
                                    break;
                                }
                            }

                            if (driftViolationRule) {
                                const message = `Location drift detected: ${drift.toFixed(4)}° (Threshold: ${driftViolationRule.thresholdValue}°)`;

                                if (!existingDriftAlert) {
                                    await upsertAlert({
                                        buoyId: buoy.id,
                                        severity: driftViolationRule.severity as AlertSeverity,
                                        message: message,
                                        source: buoy.name,
                                        status: 'active',
                                        timestamp: new Date().toISOString()
                                    });
                                    notifyChange();
                                } else if (existingDriftAlert.status === 'active') {
                                    if (existingDriftAlert.message !== message || existingDriftAlert.severity !== driftViolationRule.severity) {
                                        await upsertAlert({
                                            id: existingDriftAlert.id,
                                            message: message,
                                            severity: driftViolationRule.severity as AlertSeverity,
                                            timestamp: new Date().toISOString()
                                        });
                                        notifyChange();
                                    }
                                }
                            } else {
                                if (existingDriftAlert) {
                                    await upsertAlert({
                                        id: existingDriftAlert.id,
                                        status: 'resolved',
                                        message: `Location stabilized. Drift: ${drift.toFixed(4)}°`,
                                        timestamp: new Date().toISOString()
                                    });
                                    notifyChange();
                                }
                            }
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
