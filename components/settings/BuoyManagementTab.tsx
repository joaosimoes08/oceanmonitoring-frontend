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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Plus, Trash2, Edit2, Upload, FileCode } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { GlassCard } from "@/components/ui/glass-card";
import { toast } from "sonner";

import { getBuoys } from "@/app/actions/getBuoys";
import { updateBuoy } from "@/app/actions/updateBuoy";
import { createBuoy } from "@/app/actions/createBuoy";
import { deleteBuoy } from "@/app/actions/deleteBuoy";
import { uploadFirmware } from "@/app/actions/uploadFirmware";

interface Buoy {
    id: string; // Assuming an ID field exists for deletion
    name: string;
    description: string | null;
    status: string;
    ref_latitude: number;
    ref_longitude: number;
}

export function BuoyManagementTab() {
    const [buoys, setBuoys] = useState<Buoy[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // New Buoy State
    const [newBuoy, setNewBuoy] = useState({
        name: "",
        description: "",
        ref_latitude: "",
        ref_longitude: "",
        max_drift: "50",
        is_active: true,
        status: "active"
    });
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Edit State
    const [editingBuoy, setEditingBuoy] = useState<any>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);

    // Upload State
    const [uploadingBuoy, setUploadingBuoy] = useState<any>(null);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [firmwareVersion, setFirmwareVersion] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Delete State
    const [deletingBuoy, setDeletingBuoy] = useState<Buoy | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);

    const loadBuoys = async () => {
        try {
            const result = await getBuoys();
            if (result.success) {
                setBuoys(result.data);
            } else {
                setError(result.error || "Failed to load buoys");
            }
        } catch (err) {
            console.error("Error loading buoys:", err);
            setError("Failed to load buoys");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadBuoys();
    }, []);

    const handleAddBuoy = async () => {
        if (!newBuoy.name || !newBuoy.ref_latitude || !newBuoy.ref_longitude) {
            toast.error("Please fill in all required fields (Name, Lat, Lng).");
            return;
        }

        setIsSubmitting(true);

        const payload = {
            name: newBuoy.name,
            description: newBuoy.description,
            ref_latitude: parseFloat(newBuoy.ref_latitude),
            ref_longitude: parseFloat(newBuoy.ref_longitude),
            max_drift: parseFloat(newBuoy.max_drift) || 50,
            is_active: newBuoy.is_active,
            status: newBuoy.status
        };

        try {
            const result = await createBuoy(payload);
            if (result.success) {
                toast.success("New unit deployed successfully.");
                setIsAddOpen(false);
                setNewBuoy({
                    name: "",
                    description: "",
                    ref_latitude: "",
                    ref_longitude: "",
                    max_drift: "50",
                    is_active: true,
                    status: "active"
                });
                // Re-fetch data from server to ensure we have the latest state (including ID and formatted fields)
                await loadBuoys();
            } else {
                toast.error(result.error || "Failed to create unit");
            }
        } catch (error) {
            toast.error("Failed to create unit");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = (buoy: Buoy) => {
        setDeletingBuoy(buoy);
        setIsDeleteOpen(true);
    };

    const confirmDelete = async () => {
        if (!deletingBuoy || !deletingBuoy.id) return;

        setIsSubmitting(true);
        try {
            const result = await deleteBuoy(deletingBuoy.id, deletingBuoy.name);
            if (result.success) {
                toast.success(`Unit ${deletingBuoy.name} deleted.`);
                await loadBuoys();
            } else {
                toast.error(result.error || "Failed to delete unit");
            }
        } catch (error) {
            toast.error("Failed to delete unit");
        } finally {
            setIsSubmitting(false);
            setIsDeleteOpen(false);
            setDeletingBuoy(null);
        }
    };

    const openEdit = (buoy: any) => {
        setEditingBuoy({ ...buoy });
        setIsEditOpen(true);
    };

    const openUpload = (buoy: any) => {
        setUploadingBuoy(buoy);
        setSelectedFile(null);
        setFirmwareVersion("");
        setIsUploadOpen(true);
    };

    const handleSaveEdit = async () => {
        if (!editingBuoy) return;

        setIsEditOpen(false);

        try {
            const result = await updateBuoy(editingBuoy);

            if (result.success) {
                toast.success(`${editingBuoy.name} updated.`);
                await loadBuoys(); // Refresh data from server
            } else {
                toast.error(result.error || "Failed to update unit");
                await loadBuoys(); // Re-fetch to ensure consistency just in case
            }
        } catch (error) {
            toast.error("Failed to update unit");
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.name.endsWith(".bin")) {
            toast.error("Invalid file format. Please upload a .bin file.");
            return;
        }
        setSelectedFile(file);
    };

    const calculateSHA256 = async (file: File): Promise<string> => {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
        return hashHex;
    };

    const handleUploadSubmit = async () => {
        if (!selectedFile || !firmwareVersion || !uploadingBuoy) {
            toast.error("Please select a file and enter a version.");
            return;
        }

        setIsUploading(true);
        try {
            // 1. Calculate SHA256
            const sha256 = await calculateSHA256(selectedFile);

            // 2. Prepare FormData
            const formData = new FormData();
            formData.append("file", selectedFile);
            formData.append("version", firmwareVersion);
            formData.append("buoy_id", uploadingBuoy.id);
            formData.append("sha256", sha256);

            // 3. Call Server Action
            const result = await uploadFirmware(formData);

            if (result.success) {
                toast.success("Firmware uploaded successfully!");
                setIsUploadOpen(false);
            } else {
                toast.error(result.error || "Upload failed");
            }
        } catch (error) {
            toast.error("An error occurred during upload.");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    if (isLoading) {
        return (
            <GlassCard className="p-4 md:p-6 bg-slate-900/50 flex items-center justify-center min-h-[400px]">
                <div className="text-slate-400 animate-pulse">Loading fleet data...</div>
            </GlassCard>
        );
    }

    if (error) {
        return (
            <GlassCard className="p-4 md:p-6 glass-regular flex items-center justify-center min-h-[400px]">
                <div className="text-red-400">{error}</div>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="p-4 md:p-6 glass-regular">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">Buoy Fleet Management</h2>
                    <p className="text-sm text-slate-400">Configure deployment locations and monitor status.</p>
                </div>

                <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-cyan-600 hover:bg-cyan-700 text-white gap-2 w-full sm:w-auto">
                            <Plus className="w-4 h-4" /> Add Unit
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>Add New Unit</DialogTitle>
                            <DialogDescription className="text-slate-400">
                                Register a new monitoring unit. Fill in all database fields.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                            {/* Name */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-name" className="text-right text-slate-300">Name</Label>
                                <Input
                                    id="new-name"
                                    value={newBuoy.name}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, name: e.target.value })}
                                    placeholder="Unit-XX"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Description */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-desc" className="text-right text-slate-300">Description</Label>
                                <Input
                                    id="new-desc"
                                    value={newBuoy.description}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, description: e.target.value })}
                                    placeholder="Optional description"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Latitude */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-lat" className="text-right text-slate-300">Latitude</Label>
                                <Input
                                    id="new-lat"
                                    type="number"
                                    value={newBuoy.ref_latitude}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, ref_latitude: e.target.value })}
                                    placeholder="38.71"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Longitude */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-lng" className="text-right text-slate-300">Longitude</Label>
                                <Input
                                    id="new-lng"
                                    type="number"
                                    value={newBuoy.ref_longitude}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, ref_longitude: e.target.value })}
                                    placeholder="-9.14"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Max Drift */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-drift" className="text-right text-slate-300">Max Drift</Label>
                                <Input
                                    id="new-drift"
                                    type="number"
                                    value={newBuoy.max_drift}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, max_drift: e.target.value })}
                                    placeholder="50"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Status */}
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="new-status" className="text-right text-slate-300">Status</Label>
                                <Input
                                    id="new-status"
                                    value={newBuoy.status}
                                    onChange={(e) => setNewBuoy({ ...newBuoy, status: e.target.value })}
                                    placeholder="active"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            {/* Is Active */}
                            <div className="flex items-center space-x-2 border border-white/10 p-4 rounded-lg bg-white/5">
                                <Checkbox
                                    id="new-active"
                                    checked={newBuoy.is_active}
                                    onCheckedChange={(checked) => setNewBuoy({ ...newBuoy, is_active: !!checked })}
                                    className="border-white/50 data-[state=checked]:bg-cyan-500 data-[state=checked]:border-cyan-500"
                                />
                                <Label htmlFor="new-active" className="text-sm font-medium text-slate-300">
                                    Is Active?
                                </Label>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleAddBuoy} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                                Deploy Unit
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border border-white/10 overflow-hidden overflow-x-auto">
                <Table>
                    <TableHeader className="bg-slate-900/80">
                        <TableRow className="border-white/10 hover:bg-transparent">
                            <TableHead className="text-slate-300">Unit ID</TableHead>
                            <TableHead className="text-slate-300 hidden md:table-cell">Location</TableHead>
                            <TableHead className="text-slate-300 hidden md:table-cell">Description</TableHead>
                            <TableHead className="text-slate-300">Status</TableHead>
                            <TableHead className="text-right text-slate-300">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {buoys.map((buoy) => (
                            <TableRow key={buoy.name} className="border-white/10 hover:bg-white/5 transition-colors">
                                <TableCell className="font-medium text-white">{buoy.name}</TableCell>
                                <TableCell className="hidden md:table-cell">
                                    <div className="flex items-center gap-2 text-slate-300">
                                        <MapPin className="w-4 h-4 text-cyan-400" />
                                        <span className="text-xs font-mono">{buoy.ref_latitude?.toFixed(4) || "N/A"}, {buoy.ref_longitude?.toFixed(4) || "N/A"}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-400 text-sm hidden md:table-cell italic">
                                    {buoy.description || "EMPTY"}
                                </TableCell>
                                <TableCell>
                                    <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${buoy.status?.toLowerCase() === 'active' || buoy.status?.toLowerCase() === 'collected'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}>
                                        <div className={`w-1.5 h-1.5 rounded-full ${buoy.status?.toLowerCase() === 'active' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                                        {buoy.status ? buoy.status.charAt(0).toUpperCase() + buoy.status.slice(1).toLowerCase() : 'Unknown'}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        {buoy.status?.toLowerCase() === 'maintenance' && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => openUpload(buoy)}
                                                className="h-8 w-8 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                                                title="Upload Firmware"
                                            >
                                                <Upload className="w-4 h-4" />
                                            </Button>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => openEdit(buoy)}
                                            className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/10"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDelete(buoy)}
                                            className="h-8 w-8 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Edit Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Edit Unit {editingBuoy?.name}</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Update unit configuration and status.
                        </DialogDescription>
                    </DialogHeader>

                    {editingBuoy && (
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-lat" className="text-right text-slate-300">
                                    Latitude
                                </Label>
                                <Input
                                    id="edit-lat"
                                    type="number"
                                    value={editingBuoy.ref_latitude}
                                    onChange={(e) => setEditingBuoy({ ...editingBuoy, ref_latitude: parseFloat(e.target.value) })}
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-lng" className="text-right text-slate-300">
                                    Longitude
                                </Label>
                                <Input
                                    id="edit-lng"
                                    type="number"
                                    value={editingBuoy.ref_longitude}
                                    onChange={(e) => setEditingBuoy({ ...editingBuoy, ref_longitude: parseFloat(e.target.value) })}
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="edit-desc" className="text-right text-slate-300">
                                    Description
                                </Label>
                                <Input
                                    id="edit-desc"
                                    value={editingBuoy.description || ""}
                                    onChange={(e) => setEditingBuoy({ ...editingBuoy, description: e.target.value })}
                                    placeholder="Brief description"
                                    className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                                />
                            </div>

                            <div className="flex items-center space-x-2 border border-white/10 p-4 rounded-lg bg-white/5">
                                <Checkbox
                                    id="maintenance"
                                    checked={editingBuoy.status?.toLowerCase() === 'maintenance'}
                                    onCheckedChange={(checked) =>
                                        setEditingBuoy({ ...editingBuoy, status: checked ? 'maintenance' : 'active' })
                                    }
                                    className="border-white/50 data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                                />
                                <div className="grid gap-1.5 leading-none">
                                    <Label htmlFor="maintenance" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                        Maintenance Mode
                                    </Label>
                                    <p className="text-xs text-slate-400">
                                        Unit will stop reporting data to the main grid.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button onClick={handleSaveEdit} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Upload Dialog */}
            <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Update Firmware: {uploadingBuoy?.name}</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Upload a new .bin firmware file and specify the version.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        {/* Version Input */}
                        <div className="grid gap-2">
                            <Label htmlFor="fw-version" className="text-slate-300">Firmware Version</Label>
                            <Input
                                id="fw-version"
                                value={firmwareVersion}
                                onChange={(e) => setFirmwareVersion(e.target.value)}
                                placeholder="e.g., 1.0.2"
                                className="glass-clear border-white/10 text-white placeholder:text-slate-500/50"
                            />
                        </div>

                        {/* File Upload Area */}
                        <div className="glass-clear p-4 rounded-xl">
                            <h4 className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-3">
                                <FileCode className="w-4 h-4" /> Firmware File (.bin)
                            </h4>

                            <div className="flex flex-col gap-2">
                                <input
                                    type="file"
                                    accept=".bin"
                                    ref={fileInputRef}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                    id="firmware-upload"
                                />
                                <div
                                    className={`flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer ${selectedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:bg-slate-800/50'}`}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {selectedFile ? (
                                        <>
                                            <FileCode className="w-8 h-8 text-emerald-500 mb-2" />
                                            <span className="text-sm text-emerald-400 font-medium">{selectedFile.name}</span>
                                            <span className="text-xs text-slate-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-8 h-8 text-slate-500 mb-2" />
                                            <span className="text-sm text-slate-400">Click to select file</span>
                                            <span className="text-xs text-slate-600 mt-1">Maximum size: 4MB</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsUploadOpen(false)} className="text-slate-400" disabled={isUploading}>Cancel</Button>
                        <Button
                            onClick={handleUploadSubmit}
                            className="bg-amber-500 hover:bg-amber-600 text-white"
                            disabled={isUploading || !selectedFile || !firmwareVersion}
                        >
                            {isUploading ? "Uploading..." : "Upload & Flash"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle className="text-red-400">Confirm Deletion</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Are you sure you want to delete <span className="text-white font-semibold">{deletingBuoy?.name}</span>? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={() => setIsDeleteOpen(false)} className="text-slate-400 hover:text-white hover:bg-white/10">
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmDelete}
                            className="bg-red-500 hover:bg-red-600 text-white"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Deleting..." : "Delete Unit"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </GlassCard>
    );
}
