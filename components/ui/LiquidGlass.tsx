import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface LiquidGlassProps {
    children?: ReactNode;
    className?: string;
    variant?: "regular" | "clear" | "prominent";
    interactive?: boolean;
    shape?: "rounded" | "circle" | "capsule";
}

export function LiquidGlass({
    children,
    className,
    variant = "regular",
    interactive = false,
    shape = "rounded",
}: LiquidGlassProps) {
    return (
        <div
            className={cn(
                "transition-all",
                {
                    "glass-regular": variant === "regular",
                    "glass-clear": variant === "clear",
                    "glass-prominent": variant === "prominent",
                    "glass-interactive cursor-pointer": interactive,
                    "rounded-2xl": shape === "rounded",
                    "rounded-full": shape === "circle" || shape === "capsule",
                },
                className
            )}
        >
            {children}
        </div>
    );
}
