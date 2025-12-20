"use client";

import { usePathname } from "next/navigation";
import { AlertTriangle, AlertOctagon, Info, X } from "lucide-react";
import { useState } from "react";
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

export function GlobalAlerts({ alerts }: GlobalAlertsProps) {
    const pathname = usePathname();
    const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());
    const [isStackExpanded, setIsStackExpanded] = useState(false);
    const [page, setPage] = useState(0);
    const ITEMS_PER_PAGE = 5;

    // 1. Hide on Login Page
    if (pathname === "/login") {
        return null;
    }

    // 2. Filter Active Alerts & Not Dismissed Locally
    const activeAlerts = alerts.filter(
        (alert) =>
            alert.status === "active" &&
            !dismissedIds.has(alert.id)
    );

    if (activeAlerts.length === 0) {
        return null;
    }

    // 3. Group Alerts
    // "Battery" alerts stack. Others might show normally or in their own stack.
    // For now, let's treat essentially ALL alerts as "System Notifications" if they are critical/warning, or split.
    // THe request said "stack by battery". Let's assume most alerts are battery for now.
    // We will separate "Battery" alerts from others.
    const batteryAlerts = activeAlerts.filter(a => a.message.toLowerCase().includes("battery"));
    const otherAlerts = activeAlerts.filter(a => !a.message.toLowerCase().includes("battery"));

    const handleDismiss = (id: string) => {
        setDismissedIds((prev) => {
            const next = new Set(prev);
            next.add(id);
            return next;
        });
    };

    const severityIcon = (severity: string) => {
        switch (severity) {
            case "critical": return <AlertOctagon className="w-5 h-5 text-red-500" />;
            case "warning": return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    const severityColor = (severity: string) => {
        switch (severity) {
            case "critical": return "border-red-500/50 bg-red-500/90 text-red-50"; // More opaque for visibility
            case "warning": return "border-yellow-500/50 bg-yellow-500/90 text-yellow-50";
            default: return "border-blue-500/50 bg-blue-500/90 text-blue-50";
        }
    };

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-4 w-full max-w-sm pointer-events-none">
            {/* OTHER ALERTS (Non-stacked for now, or own stack if needed) */}
            <AnimatePresence>
                {otherAlerts.map((alert) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: 50, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50, scale: 0.95 }}
                        layout
                        className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg ${severityColor(alert.severity)}`}
                    >
                        <div className="flex-shrink-0 mt-0.5">{severityIcon(alert.severity)}</div>
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold">{alert.message}</h4>
                            <p className="text-xs opacity-80 mt-1">{alert.source} • {alert.timestamp}</p>
                        </div>
                        <button onClick={() => handleDismiss(alert.id)} className="flex-shrink-0 opacity-50 hover:opacity-100">
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* BATTERY STACK */}
            {batteryAlerts.length > 0 && (
                <div className="relative pointer-events-auto">
                    <AnimatePresence mode="wait">
                        {!isStackExpanded ? (
                            // COLLAPSED STACK VIEW
                            <motion.div
                                key="collapsed-stack"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                onClick={() => setIsStackExpanded(true)}
                                className="cursor-pointer relative z-10"
                            >
                                {/* Background Cards for Stack Effect */}
                                {batteryAlerts.length > 1 && (
                                    <>
                                        <div className="absolute top-2 left-2 w-full h-full bg-slate-800/50 border border-slate-700 rounded-xl transform scale-[0.96] translate-y-1 -z-10" />
                                        {batteryAlerts.length > 2 && (
                                            <div className="absolute top-4 left-4 w-full h-full bg-slate-800/30 border border-slate-700/50 rounded-xl transform scale-[0.92] translate-y-2 -z-20" />
                                        )}
                                    </>
                                )}

                                {/* Top Card */}
                                <div className={`flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-2xl ${severityColor(batteryAlerts[0].severity)}`}>
                                    <div className="flex-shrink-0 mt-0.5">{severityIcon(batteryAlerts[0].severity)}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start">
                                            <h4 className="text-sm font-semibold">Battery Alert</h4>
                                            <span className="text-[10px] uppercase tracking-wider opacity-70">now</span>
                                        </div>
                                        <p className="text-xs font-medium mt-1">{batteryAlerts[0].message}</p>
                                        <p className="text-xs opacity-75 mt-0.5">{batteryAlerts[0].source}</p>

                                        {batteryAlerts.length > 1 && (
                                            <p className="text-xs font-bold mt-2 opacity-90">
                                                {batteryAlerts.length - 1} more notifications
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
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Battery Alerts ({batteryAlerts.length})</span>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setIsStackExpanded(false); }}
                                        className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded-md transition-colors"
                                    >
                                        Collapse
                                    </button>
                                </div>

                                {batteryAlerts.slice(page * ITEMS_PER_PAGE, (page + 1) * ITEMS_PER_PAGE).map((alert) => (
                                    <motion.div
                                        key={alert.id}
                                        layout
                                        className={`flex items-start gap-3 p-3 rounded-lg border shadow-sm ${severityColor(alert.severity)}`}
                                    >
                                        <div className="flex-shrink-0 mt-0.5">{severityIcon(alert.severity)}</div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold">{alert.message}</h4>
                                            <p className="text-xs opacity-80">{alert.source} • {alert.timestamp}</p>
                                        </div>
                                        <button onClick={() => handleDismiss(alert.id)} className="flex-shrink-0 opacity-50 hover:opacity-100">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </motion.div>
                                ))}

                                {/* Pagination Controls */}
                                {batteryAlerts.length > ITEMS_PER_PAGE && (
                                    <div className="flex justify-center gap-4 mt-2">
                                        <button
                                            onClick={() => setPage(p => Math.max(0, p - 1))}
                                            disabled={page === 0}
                                            className="p-1 rounded-full bg-slate-800 text-slate-300 disabled:opacity-30 hover:bg-slate-700"
                                        >
                                            <motion.div whileTap={{ scale: 0.9 }}>←</motion.div>
                                        </button>
                                        <span className="text-xs text-slate-500 self-center">
                                            {page + 1} / {Math.ceil(batteryAlerts.length / ITEMS_PER_PAGE)}
                                        </span>
                                        <button
                                            onClick={() => setPage(p => (p + 1) * ITEMS_PER_PAGE < batteryAlerts.length ? p + 1 : p)}
                                            disabled={(page + 1) * ITEMS_PER_PAGE >= batteryAlerts.length}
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
            )}
        </div>
    );
}
