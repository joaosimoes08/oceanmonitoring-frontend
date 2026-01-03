"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const TabsContext = React.createContext<{
    activeTab: string;
    setActiveTab: (value: string) => void;
    hoverTab: string | null;
    setHoverTab: (value: string | null) => void;
    isDragging: boolean;
    setIsDragging: (value: boolean) => void;
} | null>(null);

function LiquidTabs({
    className,
    defaultValue,
    value,
    onValueChange,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
    const [internalValue, setInternalValue] = React.useState(defaultValue || "");
    const [hoverTab, setHoverTab] = React.useState<string | null>(null); // For drag preview
    const [isDragging, setIsDragging] = React.useState(false);

    const activeTab = value !== undefined ? value : internalValue;

    // Real update only happens when explicitly requested (click or drop)
    const commitTabChange = (val: string) => {
        if (onValueChange) {
            onValueChange(val);
        } else {
            setInternalValue(val);
        }
    };

    return (
        <TabsContext.Provider value={{
            activeTab,
            setActiveTab: commitTabChange,
            hoverTab,
            setHoverTab,
            isDragging,
            setIsDragging
        }}>
            <TabsPrimitive.Root
                className={cn("flex flex-col gap-2", className)}
                value={activeTab} // Root always gets the committed value
                onValueChange={commitTabChange} // Root updates only on commit
                {...props}
            />
        </TabsContext.Provider>
    );
}

function LiquidTabsList({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
    const context = React.useContext(TabsContext);

    // Clear drag state globally on mouse up/leave
    const handleGlobalEnd = () => {
        if (context?.isDragging && context.hoverTab) {
            context.setActiveTab(context.hoverTab); // Commit the hovered tab
        }
        context?.setIsDragging(false);
        context?.setHoverTab(null);
    };

    return (
        <TabsPrimitive.List
            onPointerLeave={handleGlobalEnd}
            onPointerUp={handleGlobalEnd}
            className={cn(
                // Added scrollbar hiding classes
                "glass-regular inline-flex h-12 w-full items-center justify-start rounded-xl p-1 gap-1 overflow-x-auto",
                "scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]",
                className
            )}
            {...props}
        />
    );
}

function LiquidTabsTrigger({
    className,
    value,
    children,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
    const context = React.useContext(TabsContext);

    // Logic: 
    // 1. If dragging (hoverTab exists), show indicator on hoverTab.
    // 2. If not dragging, show indicator on activeTab.
    const visualActive = context?.hoverTab ?? context?.activeTab;
    const isVisuallyActive = visualActive === value;

    const handlePointerDown = (e: React.PointerEvent) => {
        if (e.buttons === 1) {
            context?.setIsDragging(true);
            context?.setHoverTab(value);
        }
    };

    const handlePointerEnter = (e: React.PointerEvent) => {
        if (context?.isDragging) {
            context.setHoverTab(value);
        }
    };

    // On standard click (without drag), we just commit immediately via default Trigger behavior
    // But wait, default Trigger behavior triggers on click.
    // We need to prevent double updates if necessary or let Radix handle the click.
    // Radix Trigger handles onClick. We handle the visual override.

    return (
        <TabsPrimitive.Trigger
            value={value}
            onPointerDown={handlePointerDown}
            onPointerEnter={handlePointerEnter}
            className={cn(
                "relative flex-1 min-w-[120px] inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
                "text-slate-400 hover:text-white data-[state=active]:text-white z-10",
                // Visual override for drag state: if dragging and we are the hovered tab, force text color white
                (context?.isDragging && context?.hoverTab === value) ? "!text-white" : "",
                className
            )}
            {...props}
        >
            {isVisuallyActive && (
                <motion.div
                    layoutId="liquid-tab-indicator"
                    className="absolute inset-0 bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.3)] border border-cyan-500/30 rounded-lg -z-10"
                    transition={{
                        type: "spring",
                        bounce: 0.2,
                        duration: 0.6,
                    }}
                />
            )}
            {children}
        </TabsPrimitive.Trigger>
    );
}

function LiquidTabsContent({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            className={cn(
                "mt-4 focus-visible:outline-none",
                className
            )}
            {...props}
        />
    );
}

export { LiquidTabs, LiquidTabsList, LiquidTabsTrigger, LiquidTabsContent };
