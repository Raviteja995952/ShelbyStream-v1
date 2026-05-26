"use client";

import Link from "next/link";
import { ConnectButton } from "./ConnectButton";
import { usePathname } from "next/navigation";
import { PlaySquare, LayoutDashboard, Compass, Database, User, Settings, Home } from "lucide-react";
import clsx from "clsx";
import { useAppStore } from "@/lib/store";

export function Navbar() {
  const pathname = usePathname();
  const { userBalance } = useAppStore();

  const navLinks = [
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Studio", path: "/dashboard", icon: LayoutDashboard },
    { name: "Explorer", path: "/blob-explorer", icon: Database },
    { name: "Profile", path: "/profile", icon: User },
  ];

  const mobileLinks = [
    { name: "Home", path: "/", icon: Home },
    { name: "Explore", path: "/explore", icon: Compass },
    { name: "Studio", path: "/dashboard", icon: LayoutDashboard },
    { name: "Profile", path: "/profile", icon: User },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="w-full h-20 glass sticky top-0 z-40 border-b border-[var(--surface-border)]">
        <div className="max-w-7xl mx-auto h-full px-4 md:px-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center glow-box">
              <PlaySquare size={24} className="text-white group-hover:scale-110 transition-transform" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-white glow-text hidden sm:block">
              Shelby<span className="text-[var(--primary)]">Stream</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.path;
              return (
                <Link key={link.name} href={link.path} className={clsx("flex items-center gap-2 transition-all font-medium text-sm", isActive ? "text-[var(--primary)] glow-text" : "text-gray-400 hover:text-white")}>
                  <Icon size={17} />
                  {link.name}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 glass rounded-full border-[var(--warning)]/30 text-[var(--warning)] text-xs font-bold font-mono">
              {userBalance.toFixed(2)} S-USD
            </div>
            <Link href="/settings" className="hidden md:flex w-9 h-9 rounded-xl glass border-[var(--surface-border)] items-center justify-center text-gray-400 hover:text-white transition-colors">
              <Settings size={17} />
            </Link>
            <ConnectButton />
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass border-t border-[var(--surface-border)] flex items-center justify-around px-2 h-16">
        {mobileLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.path;
          return (
            <Link key={link.name} href={link.path} className={clsx("flex flex-col items-center gap-0.5 p-2 rounded-xl transition-colors", isActive ? "text-[var(--primary)]" : "text-gray-500 hover:text-white")}>
              <Icon size={22} />
              <span className="text-[10px] font-medium">{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
