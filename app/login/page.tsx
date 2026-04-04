import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { GlassCard } from "@/components/ui/glass-card";

function LoginContent() {
    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950 to-slate-950" />
            <div className="absolute top-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
            <div className="absolute bottom-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

            <div className="z-10 flex flex-col items-center">
                <div className="mb-8 flex flex-col items-center">
                    <div className="relative w-24 h-24 mb-6 rounded-full overflow-hidden border-2 border-cyan-500/20 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                        <img
                            src="/logo.jpg"
                            alt="Ocean IoT Logo"
                            className="object-cover w-full h-full"
                        />
                    </div>
                </div>
                
                {/* Clerk handles the entire authentication UI natively */}
                <SignIn routing="hash" />
                
                <div className="mt-8 text-center text-xs text-slate-500">
                    <p>Restricted Access System</p>
                    <p className="mt-1">© 2025 Ocean Energy Monitoring</p>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="w-8 h-8 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div></div>}>
            <LoginContent />
        </Suspense>
    );
}
