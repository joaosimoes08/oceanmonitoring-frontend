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
            case "critical": return "border-red-500/50 bg-red-500/10 text-red-100";
            case "warning": return "border-yellow-500/50 bg-yellow-500/10 text-yellow-100";
            default: return "border-blue-500/50 bg-blue-500/10 text-blue-100";
        }
    };

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-full max-w-sm pointer-events-none">
            <AnimatePresence>
                {activeAlerts.map((alert) => (
                    <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, x: 50, scale: 0.95 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 50, scale: 0.95 }}
                        layout
                        className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg ${severityColor(alert.severity)}`}
                    >
                        <div className="flex-shrink-0 mt-0.5">
                            {severityIcon(alert.severity)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold">{alert.message}</h4>
                            <p className="text-xs opacity-80 mt-1">
                                {alert.source} • {alert.timestamp}
                            </p>
                        </div>
                        <button
                            onClick={() => handleDismiss(alert.id)}
                            className="flex-shrink-0 text-white/50 hover:text-white transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
}
