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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlassCard } from "@/components/ui/glass-card";
import { MoreHorizontal, Shield, Mail, Github, Chrome, Copy } from "lucide-react";
import { toast } from "sonner";
// Define User Interface
// Define User Interface
interface User {
    id: string; // The API returns the UUID as 'id'
    name: string;
    email: string;
    role: string;
}

import { getUsers } from "@/app/actions/getUsers";
import { updateUserRole } from "@/app/actions/updateUserRole";

export function UserManagementTab() {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const result = await getUsers();

            if (result.success) {
                setUsers(result.data);
            } else {
                setError(result.error || "Failed to load users.");
            }
        } catch (err) {
            console.error("Error calling server action:", err);
            setError("Failed to load users.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: string) => {
        // Optimistic update
        const previousUsers = [...users];
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));

        try {
            const result = await updateUserRole(userId, newRole);
            if (result.success) {
                toast.success(`User role updated to ${newRole}`);
            } else {
                // Revert on failure
                setUsers(previousUsers);
                toast.error("Failed to update role");
            }
        } catch (error) {
            setUsers(previousUsers);
            toast.error("An unexpected error occurred");
        }
    };

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case "operator": return "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30";
            case "not_allowed": return "bg-red-500/20 text-red-400 hover:bg-red-500/30";
            default: return "bg-slate-500/20 text-slate-400";
        }
    };

    const formatRole = (role: string) => {
        if (role === "not_allowed") return "Not Allowed";
        return role.charAt(0).toUpperCase() + role.slice(1);
    }

    if (isLoading) {
        return (
            <GlassCard className="p-4 md:p-6 bg-slate-900/50 flex items-center justify-center min-h-[400px]">
                <div className="text-slate-400 animate-pulse">Loading users...</div>
            </GlassCard>
        );
    }

    if (error) {
        return (
            <GlassCard className="p-4 md:p-6 bg-slate-900/50 flex items-center justify-center min-h-[400px]">
                <div className="text-red-400">{error}</div>
            </GlassCard>
        );
    }

    return (
        <GlassCard className="p-4 md:p-6 bg-slate-900/50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl font-bold text-white">User Management</h2>
                    <p className="text-sm text-slate-400">Manage access and roles for the platform.</p>
                </div>
                <div className="text-xs text-slate-500">
                    {users.length} Total Users
                </div>
            </div>

            <div className="rounded-md border border-white/10 overflow-hidden overflow-x-auto">
                <Table>
                    <TableHeader className="bg-slate-900/80">
                        <TableRow className="border-white/10 hover:bg-transparent">
                            <TableHead className="text-slate-300">User</TableHead>
                            <TableHead className="text-slate-300 hidden md:table-cell">UUID</TableHead>
                            <TableHead className="text-slate-300">Role</TableHead>
                            <TableHead className="text-right text-slate-300">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => (
                            <TableRow key={user.id} className="border-white/10 hover:bg-white/5 transition-colors">
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium text-white">{user.name}</span>
                                        <span className="text-xs text-slate-400">{user.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                    <div className="flex items-center gap-2">
                                        <code className="text-xs text-slate-400 font-mono bg-white/5 px-2 py-1 rounded">
                                            {user.id}
                                        </code>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 text-slate-500 hover:text-black hover:bg-white"
                                            onClick={() => {
                                                navigator.clipboard.writeText(user.id);
                                                toast.success("UUID copied to clipboard");
                                            }}
                                        >
                                            <Copy className="w-3 h-3" />
                                        </Button>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge className={`border-0 ${getRoleBadgeColor(user.role)}`}>
                                        {formatRole(user.role)}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white hover:bg-white/10">
                                                <MoreHorizontal className="w-4 h-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200">
                                            <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                                            <DropdownMenuSeparator className="bg-slate-800" />
                                            <DropdownMenuItem onClick={() => handleRoleChange(user.id, "operator")} className="hover:bg-slate-800 focus:bg-slate-800 cursor-pointer">
                                                <Shield className="w-4 h-4 mr-2 text-cyan-500" /> Operator
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleRoleChange(user.id, "not_allowed")} className="hover:bg-slate-800 focus:bg-slate-800 cursor-pointer">
                                                <Shield className="w-4 h-4 mr-2 text-red-500" /> Not Allowed
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </GlassCard>
    );
}
