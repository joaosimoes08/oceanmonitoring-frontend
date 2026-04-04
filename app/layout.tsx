import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Ocean Energy IoT Dashboard",
  description: "Monitorização de energia das ondas",
};

import { ClerkProvider } from '@clerk/nextjs'

import { getAlerts } from "@/app/actions/getAlerts";
import { GlobalAlerts } from "@/components/layout/GlobalAlerts";
import { AlertChecker } from "@/components/alerts/AlertChecker";
import { Suspense } from "react";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const alertsResult = await getAlerts();
  const alerts = alertsResult.success && Array.isArray(alertsResult.data) ? alertsResult.data : [];

  return (
    <ClerkProvider>
      <html lang="pt">
        <body
        className={cn(
          inter.className,
          // MUDANÇA AQUI: Gradiente de Fundo "Deep Ocean"
          "min-h-screen bg-slate-950 text-slate-200 antialiased",
          "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black"
        )}
      >
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
        <GlobalAlerts alerts={alerts} />
        <AlertChecker />

        {/* Main Content Area */}
        <div className="flex min-h-screen w-full pl-0 md:pl-[80px]">
          <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 transition-all duration-300">
            {children}
          </main>
        </div>
          <Toaster position="top-right" />
        </body>
      </html>
    </ClerkProvider>
  );
}