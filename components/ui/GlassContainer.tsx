import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassContainerProps {
    children: ReactNode;
    className?: string;
}

export function GlassContainer({ children, className }: GlassContainerProps) {
    // Container for grouping glass elements, could handle shared state later
    return (
        <div className={cn("relative group", className)}>
            {children}
        </div>
    );
}
