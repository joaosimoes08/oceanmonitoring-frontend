"use client";

import { usePathname } from "next/navigation";
import { AlertTriangle, AlertOctagon, Info, X } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Alert {
    id: string;
    severity: string;
    message: string;
    source: string;
    timestamp: string;
    status: string;
}

interface GlobalAlertsProps {
    alerts: Alert[];
}

// Sub-component: Alert Stack
function AlertStack({
    title,
    alerts,
    onDismiss,
    colorClass,
    icon
}: {
    title: string;
    alerts: Alert[];
    onDismiss: (id: string) => void;
    colorClass: string;
    icon: React.ReactNode;
}) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [page, setPage] = useState(0);
    const ITEMS_PER_PAGE = 5;

    if (alerts.length === 0) return null;

    const topAlert = alerts[0];

    return (
        <div className="relative pointer-events-auto">
            <AnimatePresence mode="wait">
                {!isExpanded ? (
                    // COLLAPSED STACK VIEW
                    <motion.div
                        key="collapsed-stack"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        onClick={() => setIsExpanded(true)}
                        className="cursor-pointer relative z-10"
                    >
                        {/* Background Cards for Stack Effect */}
                        {alerts.length > 1 && (
                            <>
                                <div className="absolute top-2 left-2 w-full h-full bg-slate-800/50 border border-slate-700 rounded-xl transform scale-[0.96] translate-y-1 -z-10" />
                                {alerts.length > 2 && (
                                    <div className="absolute top-4 left-4 w-full h-full bg-slate-800/30 border border-slate-700/50 rounded-xl transform scale-[0.92] translate-y-2 -z-20" />
                                )}
                            </>
                        )}

                        {/* Top Card */}
                        <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-2xl ${colorClass}`}>
                            <div className="flex-shrink-0 mt-0.5">{icon}</div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-semibold">{title}</h4>
                                    <span className="text-[10px] uppercase tracking-wider opacity-70">now</span>
                                </div>
                                <p className="text-xs font-medium mt-1">{topAlert.message}</p>
                                <p className="text-xs opacity-75 mt-0.5">{topAlert.source}</p>

                                {alerts.length > 1 && (
                                    <p className="text-xs font-bold mt-2 opacity-90">
                                        {alerts.length - 1} more notifications
                                    </p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    // EXPANDED LIST VIEW
                    <motion.div
                        key="expanded-list"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="flex flex-col gap-2 "
                    >
                        <div className="flex justify-between items-center mb-2 px-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{title} ({alerts.length})</span>
                            <button
                                onClick={(e) => { e.stopPropagation(); setIsExpanded(false); }}
                                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded-md transition-colors"
                            >
                                Collapse
                            </button>
                        </div>

                        {alerts.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE).map((alert) => (
                            <motion.div
                                key={alert.id}
                                layout
                                className={`flex items-start gap-3 p-3 rounded-lg border shadow-sm ${colorClass}`}
                            >
                                <div className="flex-shrink-0 mt-0.5">{icon}</div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-semibold">{alert.message}</h4>
                                    <p className="text-xs opacity-80">{alert.source} • {alert.timestamp}</p>
                                </div>
                                <button onClick={() => onDismiss(alert.id)} className="flex-shrink-0 opacity-50 hover:opacity-100">
                                    <X className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}

                        {/* Pagination Controls */}
                        {alerts.length > ITEMS_PER_PAGE && (
                            <div className="flex justify-center gap-4 mt-2">
                                <button
                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                    disabled={page === 0}
                                    className="p-1 rounded-full bg-slate-800 text-slate-300 disabled:opacity-30 hover:bg-slate-700"
                                >
                                    <motion.div whileTap={{ scale: 0.9 }}>←</motion.div>
                                </button>
                                <span className="text-xs text-slate-500 self-center">
                                    {page + 1} / {Math.ceil(alerts.length / ITEMS_PER_PAGE)}
                                </span>
                                <button
                                    onClick={() => setPage(p => (p + 1) * ITEMS_PER_PAGE < alerts.length ? p + 1 : p)}
                                    disabled={(page + 1) * ITEMS_PER_PAGE >= alerts.length}
                                    className="p-1 rounded-full bg-slate-800 text-slate-300 disabled:opacity-30 hover:bg-slate-700"
                                >
                                    <motion.div whileTap={{ scale: 0.9 }}>→</motion.div>
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export function GlobalAlerts({ alerts }: GlobalAlertsProps) {
    const pathname = usePathname();
    const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

    // 1. Hide on Login Page
    if (pathname === "/login") {
        return null;
    }

    // 2. Auto-Dismiss Warning Alerts
    useEffect(() => {
        alerts.forEach(alert => {
            if (alert.severity === 'warning' && !dismissedIds.has(alert.id) && alert.status === 'active') {
                const timer = setTimeout(() => {
                    handleDismiss(alert.id);
                }, 15000); // 15 seconds
                return () => clearTimeout(timer);
            }
        });
    }, [alerts, dismissedIds]);

    // 3. Filter Active & Not Dismissed
    const activeAlerts = alerts.filter(
        (alert) =>
            alert.status === "active" &&
            !dismissedIds.has(alert.id)
    );

    if (activeAlerts.length === 0) {
        return null;
    }

    const handleDismiss = (id: string) => {
        setDismissedIds((prev) => {
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    // 4. Styles Helpers
    const severityStyles = {
        critical: {
            color: "border-red-500/50 bg-red-500/90 text-red-50",
            icon: <AlertOctagon className="w-5 h-5 text-red-100" />
        },
        warning: {
            color: "border-yellow-500/50 bg-yellow-500/90 text-yellow-950",
            icon: <AlertTriangle className="w-5 h-5 text-yellow-900" />
        },
        info: {
            color: "border-slate-500/50 bg-slate-600/90 text-slate-50",
            icon: <Info className="w-5 h-5 text-slate-200" />
        }
    };

    const getStyle = (severity: string) => {
        return severityStyles[severity as keyof typeof severityStyles] || severityStyles.info;
    };


    // 5. Grouping
    const batteryAlerts = activeAlerts.filter(a => a.message.toLowerCase().includes("battery"));
    const driftAlerts = activeAlerts.filter(a => a.message.toLowerCase().includes("drift") || a.message.toLowerCase().includes("location"));
    const otherAlerts = activeAlerts.filter(a => !a.message.toLowerCase().includes("battery") && !a.message.toLowerCase().includes("drift") && !a.message.toLowerCase().includes("location"));

    // Helper to determine group severity (highest wins for icons/color, but we usually want unified color per stack? 
    // Actually user wants stacks per TYPE. 
    // But if a stack has mixed severity? E.g. Battery Critical AND Battery Warning.
    // We should probably prioritize the color of the TOP item or the HIGHEST severity in the stack.
    // Let's use the Highest Severity for the stack color.

    const getGroupSeverity = (groupAlerts: Alert[]) => {
        if (groupAlerts.some(a => a.severity === 'critical')) return 'critical';
        if (groupAlerts.some(a => a.severity === 'warning')) return 'warning';
        return 'info';
    };

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-4 w-full max-w-sm pointer-events-none">

            {/* Battery Stack */}
            {batteryAlerts.length > 0 && (
                <AlertStack
                    title="Battery Alerts"
                    alerts={batteryAlerts}
                    onDismiss={handleDismiss}
                    colorClass={getStyle(getGroupSeverity(batteryAlerts)).color}
                    icon={getStyle(getGroupSeverity(batteryAlerts)).icon}
                />
            )}

            {/* Drift Stack */}
            {driftAlerts.length > 0 && (
                <AlertStack
                    title="Drift Alerts"
                    alerts={driftAlerts}
                    onDismiss={handleDismiss}
                    colorClass={getStyle(getGroupSeverity(driftAlerts)).color}
                    icon={getStyle(getGroupSeverity(driftAlerts)).icon}
                />
            )}

            {/* Others Stack (System) */}
            {otherAlerts.length > 0 && (
                <AlertStack
                    title="System Alerts"
                    alerts={otherAlerts}
                    onDismiss={handleDismiss}
                    colorClass={getStyle(getGroupSeverity(otherAlerts)).color}
                    icon={getStyle(getGroupSeverity(otherAlerts)).icon}
                />
            )}
        </div>
    );
}
