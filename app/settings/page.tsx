"use client";

import {
    LiquidTabs,
    LiquidTabsContent,
    LiquidTabsList,
    LiquidTabsTrigger,
} from "@/components/ui/liquid-tabs";
import { UserManagementTab } from "@/components/settings/UserManagementTab";
import { BuoyManagementTab } from "@/components/settings/BuoyManagementTab";
import { SystemLogsTab } from "@/components/settings/SystemLogsTab";
import { ExportContentTab } from "@/components/settings/ExportContentTab";
import { Settings, Users, Anchor, FileText, Database } from "lucide-react";

export default function SettingsPage() {
    return (
        <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full">
            {/* Page Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                <div>
                    <h1 className="text-2xl font-bold text-white">Platform Settings</h1>
                    <p className="text-slate-400 text-sm">Manage system configuration, users, and fleet status.</p>
                </div>
            </div>

            <LiquidTabs defaultValue="users" className="w-full">
                <LiquidTabsList className="flex w-full overflow-x-auto glass-regular rounded-xl p-1 scrollbar-hide">
                    <LiquidTabsTrigger value="users">
                        <Users className="w-4 h-4 mr-2" />
                        User Roles
                    </LiquidTabsTrigger>
                    <LiquidTabsTrigger value="buoys">
                        <Anchor className="w-4 h-4 mr-2" />
                        Buoys
                    </LiquidTabsTrigger>
                    <LiquidTabsTrigger value="logs">
                        <FileText className="w-4 h-4 mr-2" />
                        System Logs
                    </LiquidTabsTrigger>
                    <LiquidTabsTrigger value="export">
                        <Database className="w-4 h-4 mr-2" />
                        Export Content
                    </LiquidTabsTrigger>
                </LiquidTabsList>

                <div className="mt-6">
                    <LiquidTabsContent value="users">
                        <UserManagementTab />
                    </LiquidTabsContent>
                    <LiquidTabsContent value="buoys">
                        <BuoyManagementTab />
                    </LiquidTabsContent>
                    <LiquidTabsContent value="logs">
                        <SystemLogsTab />
                    </LiquidTabsContent>
                    <LiquidTabsContent value="export">
                        <ExportContentTab />
                    </LiquidTabsContent>
                </div>
            </LiquidTabs>
        </div>
    );
}
