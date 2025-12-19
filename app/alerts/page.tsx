"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Settings2 } from "lucide-react";
import { toast } from "sonner";
import TriggeredAlertsTable, { Alert } from "@/components/alerts/TriggeredAlertsTable";
import AlertsConfiguration from "@/components/alerts/AlertsConfiguration";

export default function AlertsPage() {


    return (
        <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto pb-24">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10 px-1">
                <div>
                    <h1 className="text-2xl font-bold text-white">Alerts & Notifications</h1>
                    <p className="text-slate-400 text-sm">Manage system alerts and configure threshold notifications.</p>
                </div>
            </div>

            <Tabs defaultValue="triggered" className="w-full space-y-6">
                <div className="flex overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
                    <TabsList className="bg-slate-900/50 border border-slate-800 p-1">
                        <TabsTrigger value="triggered" className="data-[state=active]:bg-cyan-950 data-[state=active]:text-cyan-400 text-slate-400">
                            <Bell className="w-4 h-4 mr-2" />
                            Triggered Alerts
                        </TabsTrigger>
                        <TabsTrigger value="configuration" className="data-[state=active]:bg-cyan-950 data-[state=active]:text-cyan-400 text-slate-400">
                            <Settings2 className="w-4 h-4 mr-2" />
                            Configuration
                        </TabsTrigger>
                    </TabsList>
                </div>

                <TabsContent value="triggered" className="space-y-4 outline-none">
                    <div className="grid gap-4">
                        <TriggeredAlertsTable />
                    </div>
                </TabsContent>

                <TabsContent value="configuration" className="space-y-4 outline-none">
                    <AlertsConfiguration />
                </TabsContent>
            </Tabs>
        </div>
    );
}
