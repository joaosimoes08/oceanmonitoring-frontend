"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/ui/glass-card";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getAlertRules } from "@/app/actions/alertRulesActions";
import { getAlerts } from "@/app/actions/getAlerts";
import { getBuoys } from "@/app/actions/getBuoys";
import { getEnergyReadings } from "@/app/actions/getEnergyReadings";
import { getTides } from "@/app/actions/getTides";
import { getWaveData } from "@/app/actions/getWaveData";

interface ExportItem {
    name: string;
    table: string;
}

const exportItems: ExportItem[] = [
    { name: "Alert Rules", table: "alert_rules" },
    { name: "Alerts", table: "alerts" },
    { name: "Units Information", table: "buoys" },
    { name: "Last Readings", table: "energy_readings" },
    { name: "Tides", table: "tides" },
    { name: "Wave Data", table: "wave_data" },
];

export function ExportContentTab() {
    // Track selected format for each table: { "alert_rules": "json", ... }
    const [selectedFormats, setSelectedFormats] = useState<Record<string, string>>({});
    const [downloading, setDownloading] = useState<string | null>(null);

    const handleFormatChange = (table: string, format: string) => {
        setSelectedFormats((prev) => ({
            ...prev,
            [table]: format,
        }));
    };

    const convertToCSV = (data: any[]) => {
        if (!data || data.length === 0) return "";

        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(","), // Header row
            ...data.map(row =>
                headers.map(fieldName => {
                    const val = row[fieldName];
                    // Handle strings with commas or quotes
                    const stringVal = val === null || val === undefined ? "" : String(val);
                    if (stringVal.includes(",") || stringVal.includes("\"") || stringVal.includes("\n")) {
                        return `"${stringVal.replace(/"/g, "\"\"")}"`;
                    }
                    return stringVal;
                }).join(",")
            )
        ];

        return csvRows.join("\n");
    };

    const downloadFile = (content: string, filename: string, type: "json" | "csv") => {
        const blob = new Blob([content], {
            type: type === "json" ? "application/json" : "text/csv;charset=utf-8;"
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleDownload = async (table: string, name: string) => {
        const format = selectedFormats[table];
        if (!format) return;

        setDownloading(table);

        try {
            let data: any[] = [];
            let success = false;
            let errorMsg = "";

            if (table === "alert_rules") {
                const res = await getAlertRules();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else if (table === "alerts") {
                const res = await getAlerts();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else if (table === "buoys") {
                const res = await getBuoys();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else if (table === "energy_readings") {
                const res = await getEnergyReadings();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else if (table === "tides") {
                const res = await getTides();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else if (table === "wave_data") {
                const res = await getWaveData();
                if (res.success && res.data) {
                    data = res.data;
                    success = true;
                } else {
                    errorMsg = res.error || "Failed";
                }
            } else {
                toast.warning(`Export action for ${name} is not implemented yet.`);
                setDownloading(null);
                return;
            }

            if (!success) {
                toast.error(`Failed to fetch data: ${errorMsg}`);
                setDownloading(null);
                return;
            }

            if (format === "json") {
                downloadFile(JSON.stringify(data, null, 2), `${table}_export.json`, "json");
            } else {
                const csvContent = convertToCSV(data);
                downloadFile(csvContent, `${table}_export.csv`, "csv");
            }

            toast.success(`${name} exported successfully`);

            // Reset dropdown to default
            setSelectedFormats((prev) => {
                const newState = { ...prev };
                delete newState[table];
                return newState;
            });

        } catch (err) {
            console.error(err);
            toast.error("An error occurred during export");
        } finally {
            setDownloading(null);
        }
    };

    return (
        <GlassCard className="p-4 md:p-6 bg-slate-900/50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">Export Content</h2>
                    <p className="text-sm text-slate-400">Export database tables to CSV or JSON format.</p>
                </div>
            </div>

            <div className="rounded-md border border-white/10 overflow-hidden overflow-x-auto">
                <Table>
                    <TableHeader className="bg-slate-900/80">
                        <TableRow className="border-white/10 hover:bg-transparent">
                            <TableHead className="text-slate-300 w-[30%]">Name</TableHead>
                            <TableHead className="text-slate-300 w-[30%]">Table</TableHead>
                            <TableHead className="text-slate-300 w-[40%] text-right">Export</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {exportItems.map((item) => (
                            <TableRow key={item.table} className="border-white/10 hover:bg-white/5 transition-colors">
                                <TableCell className="font-medium text-white">
                                    {item.name}
                                </TableCell>
                                <TableCell>
                                    <code className="text-xs text-slate-400 font-mono bg-white/5 px-2 py-1 rounded">
                                        {item.table}
                                    </code>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-3">
                                        <Select
                                            value={selectedFormats[item.table] || ""}
                                            onValueChange={(value) => handleFormatChange(item.table, value)}
                                        >
                                            <SelectTrigger className="w-[140px] bg-white/5 border-white/10 text-slate-200 focus:ring-cyan-500/50">
                                                <SelectValue placeholder="Select Format" />
                                            </SelectTrigger>
                                            <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                                                <SelectItem value="json">JSON</SelectItem>
                                                <SelectItem value="csv">CSV</SelectItem>
                                            </SelectContent>
                                        </Select>

                                        {/* Download button appears only when format is selected */}
                                        <div className="w-8 h-8 flex items-center justify-center">
                                            {selectedFormats[item.table] && (
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className="h-8 w-8 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/30"
                                                    onClick={() => handleDownload(item.table, item.name)}
                                                    disabled={downloading === item.table}
                                                    title={`Download ${item.name}`}
                                                >
                                                    {downloading === item.table ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Download className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </GlassCard>
    );
}
