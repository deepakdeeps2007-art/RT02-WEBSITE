"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  Cpu,
  Database,
  FileSearch,
  Home,
  LayoutDashboard,
  Menu,
  PackageSearch,
  Scale,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Command Centre", icon: LayoutDashboard },
  { href: "/returns", label: "Returns", icon: FileSearch },
  { href: "/analysis", label: "Live Analysis", icon: Cpu },
  { href: "/fraud", label: "Risk Intelligence", icon: ShieldAlert },
  { href: "/fairness", label: "Fairness Lab", icon: Scale },
  { href: "/quality", label: "Product Quality", icon: PackageSearch },
  { href: "/evaluation", label: "Evaluation", icon: BarChart3 },
  { href: "/data", label: "Data Universe", icon: Database },
  { href: "/settings", label: "System Control", icon: Settings },
];

export function ReturnIQBrandMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rqCyberGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF2BD6" />
          <stop offset="55%" stopColor="#B026FF" />
          <stop offset="100%" stopColor="#2675FF" />
        </linearGradient>
      </defs>
      <polygon
        points="20,2 36,11 36,29 20,38 4,29 4,11"
        stroke="url(#rqCyberGrad)"
        strokeWidth="1.8"
        fill="#130D20"
      />
      <circle cx="20" cy="20" r="6.5" stroke="#FF2BD6" strokeWidth="1.5" fill="#B026FF" fillOpacity="0.2" />
      <circle cx="20" cy="10" r="2" fill="#EDE7FF" />
      <circle cx="29" cy="25" r="2" fill="#FF2BD6" />
      <circle cx="11" cy="25" r="2" fill="#2675FF" />
      <line x1="20" y1="12" x2="20" y2="14" stroke="#EDE7FF" strokeWidth="1.3" />
      <line x1="25.5" y1="23.2" x2="27.5" y2="24.3" stroke="#FF2BD6" strokeWidth="1.3" />
      <line x1="14.5" y1="23.2" x2="12.5" y2="24.3" stroke="#2675FF" strokeWidth="1.3" />
    </svg>
  );
}

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#05030A] text-[#F8F5FF] relative">
      {/* Subtle Cyber Grid */}
      <div className="fixed inset-0 cyber-grid pointer-events-none opacity-65" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#090611]/95 backdrop-blur-md border-r border-[#FF2BD6]/20 z-30">
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#FF2BD6]/20">
          <Link href="/" className="flex items-center gap-3 group">
            <ReturnIQBrandMark className="h-9 w-9 shrink-0 drop-shadow-[0_0_12px_rgba(255,43,214,0.4)]" />
            <div>
              <div className="font-display font-bold text-base tracking-wider text-[#F8F5FF] leading-none">
                RETURNIQ
              </div>
              <div className="font-mono text-[10px] text-[#FF2BD6] tracking-wider uppercase mt-1">
                ZENITH&apos;26 · RT-02
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === "/returns" && pathname?.startsWith("/returns/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#FF2BD6] ${
                  active
                    ? "bg-[#1B122B] text-[#F8F5FF] border border-[#FF2BD6]/50 shadow-[0_0_18px_rgba(255,43,214,0.18)]"
                    : "text-[#B7A9C8] hover:bg-[#130D20] hover:text-[#F8F5FF] border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-gradient-to-b from-[#FF2BD6] to-[#B026FF] rounded-r" />
                )}
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#FF2BD6]" : "text-[#766B87]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#FF2BD6]/20 space-y-2">
          <div className="rounded-md bg-[#130D20] border border-[#B026FF]/35 p-3">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#EDE7FF]">
              <Activity className="h-3.5 w-3.5 text-[#FF2BD6]" />
              <span>10:1 COST POLICY</span>
            </div>
            <p className="mt-1 text-[11px] text-[#B7A9C8] leading-relaxed">
              Wrong block = 10x missed fraud. Calibrated 3-way cyberpunk triage active.
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-[#B7A9C8] hover:text-[#FF2BD6] hover:bg-[#130D20] transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Neural Reactor Home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-xs bg-[#090611] border-r border-[#FF2BD6]/30 flex flex-col z-10">
            <div className="flex items-center justify-between h-16 px-5 border-b border-[#FF2BD6]/20">
              <div className="flex items-center gap-2.5">
                <ReturnIQBrandMark className="h-7 w-7" />
                <span className="font-display font-bold text-base text-[#F8F5FF]">RETURNIQ</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#B7A9C8] hover:text-[#FF2BD6]"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href === "/returns" && pathname?.startsWith("/returns/"));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                      active
                        ? "bg-[#1B122B] text-[#F8F5FF] border border-[#FF2BD6]/50"
                        : "text-[#B7A9C8] hover:bg-[#130D20]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-[#FF2BD6]" : "text-[#766B87]"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-[#B7A9C8] hover:bg-[#130D20]"
              >
                <Home className="h-4 w-4 text-[#766B87]" />
                <span>Neural Reactor Home</span>
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-30 bg-[#090611]/90 backdrop-blur-md border-b border-[#FF2BD6]/20 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#B7A9C8] hover:bg-[#130D20] hover:text-[#FF2BD6]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-semibold text-[#F8F5FF] truncate leading-tight tracking-wide">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#B7A9C8] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[#32E6A1]/40 bg-[#32E6A1]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#32E6A1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#32E6A1] animate-pulse" />
              NEURAL ONLINE
            </span>
            <span className="hidden md:inline-flex items-center rounded-md border border-[#B026FF]/40 bg-[#130D20] px-2.5 py-1 font-mono text-[11px] font-medium text-[#EDE7FF]">
              UV ENGINEERS · ZE2K26152
            </span>
            <Link
              href="/settings"
              className="p-2 rounded-md border border-[#FF2BD6]/25 bg-[#130D20] text-[#B7A9C8] hover:text-[#FF2BD6] hover:border-[#FF2BD6]/60 transition-colors"
              aria-label="System Status and Settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
