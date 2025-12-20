"use client";

import { useState, useEffect } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, BellOff, Info, AlertTriangle, AlertOctagon, ChevronLeft, ChevronRight, Plus, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { logAction } from "@/app/actions/logAction";
import { getAlerts, upsertAlert, Alert, AlertSeverity } from "@/app/actions/getAlerts";
import { useRouter } from "next/navigation";

export default function TriggeredAlertsTable() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const router = useRouter();

    const fetchAlertsData = async () => {
        const result = await getAlerts();
        if (result.success && result.data) {
            setAlerts(result.data);
        } else {
            toast.error("Failed to load alerts");
        }
    };

    useEffect(() => {
        fetchAlertsData();
    }, []);

    // Column Visibility State
    const [visibleColumns, setVisibleColumns] = useState({
        severity: true,
        message: true,
        source: true,
        time: true,
        status: true,
        actions: true
    });

    // Initialize defaults based on screen size
    useState(() => {
        if (typeof window !== "undefined" && window.innerWidth < 768) {
            setVisibleColumns(prev => ({
                ...prev,
                source: false,
                time: false,
                status: false
            }));
        }
    });

    const handleIgnore = async (id: string) => {
        // Optimistic update
        const originalAlerts = [...alerts];
        setAlerts((prev) =>
            prev.map((alert) =>
                alert.id === id ? { ...alert, status: "ignored" } : alert
            )
        );

        const result = await upsertAlert({ id, status: "ignored" });

        if (result.success) {
            toast.success("Alert ignored.");
            logAction({
                type: "USER_ACTION",
                source: "AlertsTable",
                message: `Alert ${id} ignored by user.`
            });
            await fetchAlertsData(); // Re-fetch to ensure consistency
            router.refresh(); // Update Server Components (GlobalAlerts)
        } else {
            setAlerts(originalAlerts); // Revert on failure
            toast.error("Failed to ignore alert.");
        }
    };

    // Pagination Logic
    const totalPages = Math.ceil(alerts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentAlerts = alerts.slice(startIndex, startIndex + itemsPerPage);

    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const statusBadge = (status: string) => {
        if (status === "active") {
            return (
                <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/20 animate-pulse">
                    Active
                </Badge>
            );
        }
        if (status === "resolved") {
            return (
                <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                    Resolved
                </Badge>
            );
        }
        return (
            <Badge variant="outline" className="bg-slate-500/10 text-slate-400 border-slate-500/20">
                Ignored
            </Badge>
        );
    };

    const severityIcon = (severity: AlertSeverity) => {
        switch (severity) {
            case "critical":
                return <AlertOctagon className="w-5 h-5 text-red-500" />;
            case "warning":
                return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
            case "info":
                return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <div className="space-y-4">
            {/* Actions Bar */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
                <div className="p-4 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                        <Bell className="w-5 h-5 text-cyan-400" />
                        System Notifications
                    </h3>

                    <div className="flex gap-2 items-center">
                        <Badge variant="secondary" className="bg-slate-800 text-slate-300 mr-2">
                            {alerts.filter(a => a.status === 'active').length} Active
                        </Badge>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 hover:bg-slate-700">
                                    <Settings2 className="w-4 h-4 mr-2" />
                                    Columns
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200">
                                <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-slate-800" />
                                <DropdownMenuCheckboxItem
                                    checked={visibleColumns.source}
                                    onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, source: checked }))}
                                >
                                    Source
                                </DropdownMenuCheckboxItem>
                                <DropdownMenuCheckboxItem
                                    checked={visibleColumns.time}
                                    onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, time: checked }))}
                                >
                                    Time
                                </DropdownMenuCheckboxItem>
                                <DropdownMenuCheckboxItem
                                    checked={visibleColumns.status}
                                    onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, status: checked }))}
                                >
                                    Status
                                </DropdownMenuCheckboxItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[300px]">
                    <Table>
                        <TableHeader className="bg-slate-950/50">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                {visibleColumns.severity && <TableHead className="text-slate-400 w-[50px]">Sev</TableHead>}
                                {visibleColumns.message && <TableHead className="text-slate-400">Message</TableHead>}
                                {visibleColumns.source && <TableHead className="text-slate-400">Source</TableHead>}
                                {visibleColumns.time && <TableHead className="text-slate-400">Time</TableHead>}
                                {visibleColumns.status && <TableHead className="text-slate-400">Status</TableHead>}
                                {visibleColumns.actions && <TableHead className="text-right text-slate-400">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="wait">
                                {currentAlerts.map((alert) => (
                                    <TableRow key={alert.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                                        {visibleColumns.severity && (
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {severityIcon(alert.severity)}
                                                </div>
                                            </TableCell>
                                        )}
                                        {visibleColumns.message && (
                                            <TableCell className="font-medium text-slate-200">
                                                {alert.message}
                                                {/* Mobile Context fallback if columns hidden */}
                                                {(!visibleColumns.source || !visibleColumns.time) && (
                                                    <div className="md:hidden text-xs text-slate-500 mt-1">
                                                        {!visibleColumns.source && <span>{alert.source} • </span>}
                                                        {!visibleColumns.time && <span>{alert.timestamp}</span>}
                                                    </div>
                                                )}
                                            </TableCell>
                                        )}
                                        {visibleColumns.source && <TableCell className="text-slate-400">{alert.source}</TableCell>}
                                        {visibleColumns.time && <TableCell className="text-slate-400">{alert.timestamp}</TableCell>}
                                        {visibleColumns.status && <TableCell>{statusBadge(alert.status)}</TableCell>}
                                        {visibleColumns.actions && (
                                            <TableCell className="text-right">
                                                {alert.status === "active" && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleIgnore(alert.id)}
                                                        className="text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                                                        title="Ignore Alert"
                                                    >
                                                        <BellOff className="w-4 h-4 mr-2" />
                                                        Ignore
                                                    </Button>
                                                )}
                                            </TableCell>
                                        )}
                                    </TableRow>
                                ))}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                    <div className="text-sm text-slate-400">
                        Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, alerts.length)} of {alerts.length} alerts
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={prevPage}
                            disabled={currentPage === 1}
                            className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={nextPage}
                            disabled={currentPage === totalPages}
                            className="border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
