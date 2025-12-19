"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  LayoutDashboard,
  Zap,
  Waves,
  Bell,
  MapPin,
  Settings,
  Menu,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import { toast } from "sonner";

// Definição dos Menus
const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Energia", icon: Zap, href: "/energy" },
  { name: "Condições Oceânicas", icon: Waves, href: "/waves" },
  { name: "Alertas", icon: Bell, href: "/alerts" },
  { name: "Localização e Frota", icon: MapPin, href: "/fleet" },
  { name: "Configurações", icon: Settings, href: "/settings" },
];

export default function Sidebar() {
  const [isHovered, setIsHovered] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const supabase = createClient();

  // Variantes para animação do Framer Motion
  const sidebarVariants = {
    collapsed: { width: "80px" },
    expanded: { width: "280px" },
  };

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, [supabase.auth]);

  useEffect(() => {
    if (searchParams.get("welcome") === "true") {
      const username = searchParams.get("username") || "Investigator";
      setTimeout(() => {
        toast.success(`Welcome, ${username}!`, {
          style: {
            background: "linear-gradient(to right, #06b6d4, #3b82f6)",
            border: "none",
            color: "white"
          }
        });
        // Clean up URL
        router.replace(pathname);
      }, 500); // Small delay to ensure UI is ready
    }
  }, [searchParams, router, pathname]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  if (pathname === "/login") return null;

  return (
    <>
      {/* --- DESKTOP SIDEBAR --- */}
      <motion.aside
        className={cn(
          "hidden md:flex flex-col h-screen fixed left-0 top-0 z-40 bg-slate-950 border-r border-slate-800 text-slate-100 shadow-xl overflow-hidden"
        )}
        initial="collapsed"
        animate={isHovered ? "expanded" : "collapsed"}
        variants={sidebarVariants}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="h-20 flex items-center justify-center border-b border-slate-800/50">
          <div className="flex items-center gap-3 overflow-hidden px-4 w-full">
            <div className="min-w-[40px] h-10 relative rounded-lg overflow-hidden shadow-[0_0_15px_rgba(6,182,212,0.5)]">
              <Image src="/logo.jpg" alt="Ocean IoT Logo" fill className="object-cover" />
            </div>
            <motion.span
              className="font-bold text-lg whitespace-nowrap text-cyan-400 overflow-hidden"
              initial={{ width: 0, opacity: 0 }}
              animate={{
                width: isHovered ? "auto" : 0,
                opacity: isHovered ? 1 : 0
              }}
              transition={{ duration: 0.2 }}
            >
              Ocean IoT
            </motion.span>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 flex flex-col gap-2 p-4 mt-4">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden",
                    isActive
                      ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                      : "hover:bg-slate-800 text-slate-400 hover:text-white"
                  )}
                >
                  {/* Indicador de Ativo (Glow effect) */}
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute left-0 w-1 h-full bg-cyan-500 rounded-r-full"
                    />
                  )}

                  <item.icon className={cn("min-w-[24px] w-6 h-6 z-10", isActive && "text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]")} />

                  <motion.span
                    className="whitespace-nowrap font-medium z-10 overflow-hidden"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{
                      width: isHovered ? "auto" : 0,
                      opacity: isHovered ? 1 : 0,
                      x: isHovered ? 0 : -10
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.name}
                  </motion.span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer User Profile (Opcional) */}
        <div className="p-4 border-t border-slate-800/50">
          <div className="flex items-center gap-4 overflow-hidden">
            {user?.user_metadata?.avatar_url ? (
              <div className="min-w-[40px] h-10 rounded-full border border-white/10 overflow-hidden relative">
                <Image
                  src={user.user_metadata.avatar_url}
                  alt="User Avatar"
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="min-w-[40px] h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 border border-white/10 flex items-center justify-center font-bold text-white uppercase">
                {user?.email?.[0] || "U"}
              </div>
            )}

            <motion.div
              className="flex flex-col overflow-hidden"
              initial={{ width: 0, opacity: 0 }}
              animate={{
                width: isHovered ? "auto" : 0,
                opacity: isHovered ? 1 : 0
              }}
              transition={{ duration: 0.2 }}
            >
              <span className="text-sm font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]">
                {user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User"}
              </span>
              <span className="text-xs text-slate-400 whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px]" title={user?.email}>
                {user?.email || "Loading..."}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0 }}
              transition={{ delay: 0.1 }}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSignOut}
                className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.aside>

      {/* --- MOBILE HEADER / TRIGGER --- */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4 z-50">
        <span className="font-bold text-cyan-400">Ocean IoT</span>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-slate-950 border-slate-800 text-white w-[300px]">
            <div className="mt-8 flex flex-col gap-2">
              {menuItems.map((item) => (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-800 text-slate-300">
                  <item.icon className="w-5 h-5 text-cyan-500" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>

            {/* Mobile Footer User Profile */}
            <div className="absolute bottom-4 left-4 right-4 p-4 border-t border-slate-800/50 bg-slate-900/50 rounded-xl">
              <div className="flex items-center gap-3 overflow-hidden">
                {user?.user_metadata?.avatar_url ? (
                  <div className="min-w-[40px] h-10 rounded-full border border-white/10 overflow-hidden relative">
                    <Image
                      src={user.user_metadata.avatar_url}
                      alt="User Avatar"
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="min-w-[40px] h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 border border-white/10 flex items-center justify-center font-bold text-white uppercase">
                    {user?.email?.[0] || "U"}
                  </div>
                )}

                <div className="flex flex-col flex-1 overflow-hidden">
                  <span className="text-sm font-bold text-white whitespace-nowrap overflow-hidden text-ellipsis">
                    {user?.user_metadata?.full_name || user?.email?.split("@")[0] || "User"}
                  </span>
                  <span className="text-xs text-slate-400 whitespace-nowrap overflow-hidden text-ellipsis" title={user?.email}>
                    {user?.email || "Loading..."}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleSignOut}
                  className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div >
    </>
  );
}