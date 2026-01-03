import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
}

export function GlassCard({ children, className }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-regular rounded-xl p-4 overflow-hidden",
        className
      )}
    >
      {children}
    </div>
  );
}