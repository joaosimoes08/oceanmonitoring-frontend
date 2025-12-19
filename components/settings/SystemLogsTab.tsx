"use client";

import { useEffect, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/glass-card";
import { Database, AlertTriangle, Info, Server, UserCog } from "lucide-react";
import { getLogs } from "@/app/actions/getLogs";

interface Log {
    id: string;
    level: string; // Corrected from 'type' to 'level' based on schema
    source: string;
    message: string;
    timestamp: string;
}

export function SystemLogsTab() {
    const [logs, setLogs] = useState<Log[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchLogs = async () => {
        try {
            const result = await getLogs();
            if (result.success && Array.isArray(result.data)) {
                // Map backend 'level' or 'type' to our interface if needed, assuming backend returns matches
                // Filter out empty IDs just in case
                setLogs(result.data);
            }
        } catch (error) {
            console.error("Failed to fetch logs", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
        // Poll for new logs every 5 minutes
        const interval = setInterval(fetchLogs, 300000);
        return () => clearInterval(interval);
    }, []);

    const getTypeBadge = (type: string) => {
        // Normalize type just in case
        const normalizedType = type ? type.toUpperCase() : "INFO";

        if (normalizedType.includes("DB_")) {
            return <Badge variant="outline" className="text-emerald-400 border-emerald-500/30 bg-emerald-500/10"><Database className="w-3 h-3 mr-1" /> Database</Badge>;
        }

        switch (normalizedType) {
            case "WARN":
            case "WARNING":
                return <Badge variant="outline" className="text-amber-400 border-amber-500/30 bg-amber-500/10"><AlertTriangle className="w-3 h-3 mr-1" /> Warning</Badge>;
            case "USER_ACTION":
                return <Badge variant="outline" className="text-purple-400 border-purple-500/30 bg-purple-500/10"><UserCog className="w-3 h-3 mr-1" /> User Action</Badge>;
            case "SENSOR_DATA":
                return <Badge variant="outline" className="text-blue-400 border-blue-500/30 bg-blue-500/10"><Server className="w-3 h-3 mr-1" /> Sensor Data</Badge>;
            case "ERROR":
            case "CRITICAL":
                return <Badge variant="outline" className="text-red-400 border-red-500/30 bg-red-500/10"><AlertTriangle className="w-3 h-3 mr-1" /> Critical</Badge>;
            default:
                return <Badge variant="outline" className="text-slate-400 border-slate-500/30"><Info className="w-3 h-3 mr-1" /> Info</Badge>;
        }
    };

    return (
        <GlassCard className="p-6 bg-slate-900/50 flex flex-col h-[600px]">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">System Audit Logs</h2>
                    <p className="text-sm text-slate-400">Real-time trail of sensor ingestion and database operations.</p>
                </div>
                {isLoading && <span className="text-xs text-slate-500 animate-pulse">Syncing...</span>}
            </div>

            <div className="rounded-md border border-white/10 flex-1 overflow-hidden relative">
                <div className="absolute inset-0 overflow-auto">
                    <Table>
                        <TableHeader className="bg-slate-900/80 sticky top-0 z-10 backdrop-blur-md">
                            <TableRow className="border-white/10 hover:bg-transparent">
                                <TableHead className="text-slate-300 w-[180px] hidden md:table-cell">Timestamp</TableHead>
                                <TableHead className="text-slate-300 w-[140px]">Category</TableHead>
                                <TableHead className="text-slate-300 w-[150px] hidden md:table-cell">Source</TableHead>
                                <TableHead className="text-slate-300">Message</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {logs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-slate-500 h-24">
                                        No logs found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                logs.map((log) => (
                                    <TableRow key={log.id} className="border-white/10 hover:bg-white/5 transition-colors">
                                        <TableCell className="text-sm text-slate-400 font-mono hidden md:table-cell">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </TableCell>
                                        <TableCell>{getTypeBadge(log.level)}</TableCell>
                                        <TableCell className="text-sm text-slate-300 font-medium hidden md:table-cell">{log.source}</TableCell>
                                        <TableCell className="text-slate-300">{log.message}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </GlassCard>
    );
}
