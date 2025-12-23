"use client";

import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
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

            <Tabs defaultValue="users" className="w-full">
                <TabsList className="flex w-full overflow-x-auto bg-slate-900/50 border border-white/10 scrollbar-hide">
                    <TabsTrigger value="users" className="flex-1 min-w-[120px] text-slate-400 hover:text-white data-[state=active]:bg-cyan-500 data-[state=active]:text-white transition-colors">
                        <Users className="w-4 h-4 mr-2" />
                        User Roles
                    </TabsTrigger>
                    <TabsTrigger value="buoys" className="flex-1 min-w-[120px] text-slate-400 hover:text-white data-[state=active]:bg-cyan-500 data-[state=active]:text-white transition-colors">
                        <Anchor className="w-4 h-4 mr-2" />
                        Buoys
                    </TabsTrigger>
                    <TabsTrigger value="logs" className="flex-1 min-w-[120px] text-slate-400 hover:text-white data-[state=active]:bg-cyan-500 data-[state=active]:text-white transition-colors">
                        <FileText className="w-4 h-4 mr-2" />
                        System Logs
                    </TabsTrigger>
                    <TabsTrigger value="export" className="flex-1 min-w-[120px] text-slate-400 hover:text-white data-[state=active]:bg-cyan-500 data-[state=active]:text-white transition-colors">
                        <Database className="w-4 h-4 mr-2" />
                        Export Content
                    </TabsTrigger>
                </TabsList>

                <div className="mt-6">
                    <TabsContent value="users" className="m-0 focus-visible:outline-none">
                        <UserManagementTab />
                    </TabsContent>
                    <TabsContent value="buoys" className="m-0 focus-visible:outline-none">
                        <BuoyManagementTab />
                    </TabsContent>
                    <TabsContent value="logs" className="m-0 focus-visible:outline-none">
                        <SystemLogsTab />
                    </TabsContent>
                    <TabsContent value="export" className="m-0 focus-visible:outline-none">
                        <ExportContentTab />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
