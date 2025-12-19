"use client";

import { useState } from "react";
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
import { AlertTriangle, AlertOctagon, Info, Edit, Plus, Save, Trash2, ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { logAction } from "@/app/actions/logAction";

export type SeverityLevel = "info" | "warning" | "critical";

export interface AlertRule {
    id: string;
    name: string;
    target: string;
    thresholdValue: string;
    thresholdUnit: string;
    category: string;
    severity: SeverityLevel;
}

const INITIAL_RULES: AlertRule[] = [
    {
        id: "1",
        name: "Low Battery Warning",
        target: "Battery Level",
        thresholdValue: "20",
        thresholdUnit: "%",
        category: "Power",
        severity: "warning"
    },
    {
        id: "2",
        name: "Critical Battery",
        target: "Battery Level",
        thresholdValue: "5",
        thresholdUnit: "%",
        category: "Power",
        severity: "critical"
    },
    {
        id: "3",
        name: "High Wave Height",
        target: "Wave Height",
        thresholdValue: "4.5",
        thresholdUnit: "m",
        category: "Ocean Conditions",
        severity: "warning"
    },
    {
        id: "4",
        name: "Connection Timeout",
        target: "Heartbeat",
        thresholdValue: "10",
        thresholdUnit: "min",
        category: "Connectivity",
        severity: "critical"
    }
];

export default function AlertsConfiguration() {
    const [rules, setRules] = useState<AlertRule[]>(INITIAL_RULES);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<AlertRule | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const totalPages = Math.ceil(rules.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentRules = rules.slice(startIndex, startIndex + itemsPerPage);

    // Column Visibility
    const [visibleColumns, setVisibleColumns] = useState({
        name: true,
        target: true,
        threshold: true,
        category: true,
        severity: true,
        actions: true
    });

    // Initialize defaults based on screen size
    useState(() => {
        if (typeof window !== "undefined" && window.innerWidth < 768) {
            setVisibleColumns(prev => ({
                ...prev,
                target: false,
                category: false,
                severity: false
            }));
        }
    });

    const nextPage = () => {
        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
    };

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    // Form State
    const [formData, setFormData] = useState<Omit<AlertRule, "id">>({
        name: "",
        target: "",
        thresholdValue: "",
        thresholdUnit: "",
        category: "",
        severity: "info"
    });

    const handleOpenCreate = () => {
        setEditingRule(null);
        setFormData({
            name: "",
            target: "",
            thresholdValue: "",
            thresholdUnit: "",
            category: "",
            severity: "info"
        });
        setIsDialogOpen(true);
    };

    const handleOpenEdit = (rule: AlertRule) => {
        setEditingRule(rule);
        setFormData({
            name: rule.name,
            target: rule.target,
            thresholdValue: rule.thresholdValue,
            thresholdUnit: rule.thresholdUnit,
            category: rule.category,
            severity: rule.severity
        });
        setIsDialogOpen(true);
    };

    const handleSave = () => {
        if (!formData.name || !formData.target || !formData.thresholdValue) {
            toast.error("Please fill in all required fields.");
            return;
        }

        if (editingRule) {
            // Edit Mode
            setRules(prev => prev.map(r => r.id === editingRule.id ? { ...formData, id: r.id } : r));
            toast.success("Rule updated successfully.");
            logAction({
                type: "USER_ACTION",
                source: "AlertsConfig",
                message: `Rule ${formData.name} updated.`
            });
        } else {
            // Create Mode
            const newRule: AlertRule = {
                id: Math.random().toString(36).substr(2, 9),
                ...formData
            };
            setRules(prev => [...prev, newRule]);
            toast.success("New rule created successfully.");
            logAction({
                type: "USER_ACTION",
                source: "AlertsConfig",
                message: `Rule ${formData.name} created.`
            });
        }
        setIsDialogOpen(false);
    };

    const handleDelete = (id: string) => {
        const ruleName = rules.find(r => r.id === id)?.name || id;
        setRules(prev => prev.filter(r => r.id !== id));
        toast.success("Rule deleted.");
        logAction({
            type: "USER_ACTION",
            source: "AlertsConfig",
            message: `Rule ${ruleName} deleted.`
        });
    };

    const severityBadge = (severity: SeverityLevel) => {
        switch (severity) {
            case "critical":
                return <Badge variant="outline" className="border-red-500 text-red-400 bg-red-500/10">Critical</Badge>;
            case "warning":
                return <Badge variant="outline" className="border-yellow-500 text-yellow-400 bg-yellow-500/10">Warning</Badge>;
            case "info":
                return <Badge variant="outline" className="border-blue-500 text-blue-400 bg-blue-500/10">Info</Badge>;
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Alert Rules</h2>

                <div className="flex gap-2">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="bg-slate-900 border-slate-700 hover:bg-slate-800 text-slate-300">
                                <Settings2 className="w-4 h-4 mr-2" />
                                Columns
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200">
                            <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-slate-800" />
                            <DropdownMenuCheckboxItem
                                checked={visibleColumns.target}
                                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, target: checked }))}
                            >
                                Target
                            </DropdownMenuCheckboxItem>
                            <DropdownMenuCheckboxItem
                                checked={visibleColumns.category}
                                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, category: checked }))}
                            >
                                Category
                            </DropdownMenuCheckboxItem>
                            <DropdownMenuCheckboxItem
                                checked={visibleColumns.severity}
                                onCheckedChange={(checked) => setVisibleColumns(prev => ({ ...prev, severity: checked }))}
                            >
                                Severity
                            </DropdownMenuCheckboxItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button onClick={handleOpenCreate} className="bg-cyan-600 hover:bg-cyan-500 text-white">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Rule
                    </Button>
                </div>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{editingRule ? "Edit Alert Rule" : "Create New Alert Rule"}</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Define the conditions that trigger this system alert.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-slate-300">Name</Label>
                            <Input
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="col-span-3 bg-slate-950 border-slate-700"
                                placeholder="e.g. Low Battery"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-slate-300">Target</Label>
                            <Select
                                value={formData.target}
                                onValueChange={(v) => {
                                    let unit = "";
                                    switch (v) {
                                        case "Battery Level": unit = "%"; break;
                                        case "Wave Height": unit = "m"; break;
                                        case "Wave Period": unit = "s"; break;
                                        case "Water Temperature": unit = "°C"; break;
                                        case "Wind Speed": unit = "m/s"; break;
                                        case "Power Output": unit = "W"; break;
                                        case "Voltage": unit = "V"; break;
                                        case "Heartbeat": unit = "min"; break;
                                        case "GPS Location": unit = "°"; break;
                                        default: unit = "";
                                    }
                                    setFormData({ ...formData, target: v, thresholdUnit: unit });
                                }}
                            >
                                <SelectTrigger className="col-span-3 bg-slate-950 border-slate-700">
                                    <SelectValue placeholder="Select target variable" />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                                    <SelectItem value="Battery Level">Battery Level</SelectItem>
                                    <SelectItem value="Wave Height">Wave Height</SelectItem>
                                    <SelectItem value="Wave Period">Wave Period</SelectItem>
                                    <SelectItem value="Water Temperature">Water Temperature</SelectItem>
                                    <SelectItem value="Wind Speed">Wind Speed</SelectItem>
                                    <SelectItem value="Power Output">Power Output</SelectItem>
                                    <SelectItem value="Voltage">Voltage</SelectItem>
                                    <SelectItem value="Heartbeat">Heartbeat / Connectivity</SelectItem>
                                    <SelectItem value="GPS Location">GPS Location (Drift)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-slate-300">Threshold</Label>
                            <div className="col-span-3 flex gap-2">
                                <Input
                                    value={formData.thresholdValue}
                                    onChange={e => setFormData({ ...formData, thresholdValue: e.target.value })}
                                    className="bg-slate-950 border-slate-700 flex-1"
                                    placeholder="Value"
                                    type="number"
                                />
                                <Input
                                    value={formData.thresholdUnit}
                                    onChange={e => setFormData({ ...formData, thresholdUnit: e.target.value })}
                                    className="bg-slate-950 border-slate-700 w-20"
                                    placeholder="Unit"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-slate-300">Category</Label>
                            <Input
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="col-span-3 bg-slate-950 border-slate-700"
                                placeholder="e.g. Power"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right text-slate-300">Severity</Label>
                            <Select
                                value={formData.severity}
                                onValueChange={(v) => setFormData({ ...formData, severity: v as SeverityLevel })}
                            >
                                <SelectTrigger className="col-span-3 bg-slate-950 border-slate-700">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                                    <SelectItem value="info">Info</SelectItem>
                                    <SelectItem value="warning">Warning</SelectItem>
                                    <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="text-slate-400">Cancel</Button>
                        <Button onClick={handleSave} className="bg-cyan-600 hover:bg-cyan-500">Save Rule</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
                <Table>
                    <TableHeader className="bg-slate-950/50">
                        <TableRow className="border-slate-800 hover:bg-transparent">
                            <TableHead className="text-slate-400">Name</TableHead>
                            {visibleColumns.target && <TableHead className="text-slate-400">Target</TableHead>}
                            <TableHead className="text-slate-400">Threshold</TableHead>
                            {visibleColumns.category && <TableHead className="text-slate-400">Category</TableHead>}
                            {visibleColumns.severity && <TableHead className="text-slate-400">Severity</TableHead>}
                            <TableHead className="text-right text-slate-400">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {currentRules.map((rule) => (
                            <TableRow key={rule.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                                <TableCell className="font-medium text-slate-200">
                                    {rule.name}
                                    {/* Mobile Fallback */}
                                    {!visibleColumns.target && <div className="text-xs text-slate-500">{rule.target}</div>}
                                </TableCell>
                                {visibleColumns.target && <TableCell className="text-slate-400">{rule.target}</TableCell>}
                                <TableCell className="text-slate-300 font-mono">
                                    {rule.thresholdValue} <span className="text-slate-500 text-xs">{rule.thresholdUnit}</span>
                                </TableCell>
                                {visibleColumns.category && <TableCell className="text-slate-400">{rule.category}</TableCell>}
                                {visibleColumns.severity && <TableCell>{severityBadge(rule.severity)}</TableCell>}
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleOpenEdit(rule)}
                                            className="h-8 w-8 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(rule.id)}
                                            className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-slate-800 flex items-center justify-between">
                    <div className="text-sm text-slate-400">
                        Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, rules.length)} of {rules.length} rules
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
        </div >
    );
}
