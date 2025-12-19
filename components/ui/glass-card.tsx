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
        "bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-4 shadow-xl overflow-hidden",
        className
      )}
    >
      {children}
    </div>
  );
}