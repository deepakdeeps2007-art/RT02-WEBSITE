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
      <polygon
        points="20,2 36,11 36,29 20,38 4,29 4,11"
        stroke="#D9B061"
        strokeWidth="1.5"
        fill="#FFFFFF"
      />
      <circle cx="20" cy="20" r="6.5" stroke="#171717" strokeWidth="1.3" fill="#F8F8F4" />
      <circle cx="20" cy="10" r="1.8" fill="#D9B061" />
      <circle cx="29" cy="25" r="1.8" fill="#171717" />
      <circle cx="11" cy="25" r="1.8" fill="#5B4632" />
      <line x1="20" y1="11.8" x2="20" y2="13.5" stroke="#171717" strokeWidth="1.2" />
      <line x1="25.6" y1="23.2" x2="27.4" y2="24.2" stroke="#D9B061" strokeWidth="1.2" />
      <line x1="14.4" y1="23.2" x2="12.6" y2="24.2" stroke="#5B4632" strokeWidth="1.2" />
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
    <div className="min-h-screen flex bg-[#F1F6F4] text-[#171717] relative">
      {/* Subtle architectural grid */}
      <div className="fixed inset-0 luxury-grid pointer-events-none opacity-75" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#FFFFFF] border-r border-[#E7E2D8] z-30">
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#E7E2D8]">
          <Link href="/" className="flex items-center gap-3 group">
            <ReturnIQBrandMark className="h-9 w-9 shrink-0" />
            <div>
              <div className="font-serif font-bold text-xl tracking-wide text-[#20211F] leading-none">
                RETURNIQ
              </div>
              <div className="font-mono text-[9px] text-[#3A3028] tracking-widest uppercase mt-1">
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
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#D9B061] ${
                  active
                    ? "bg-[#F8F6F0] text-[#20211F] border border-[#D9B061]/70 shadow-[0_2px_10px_rgba(32,39,36,0.06)]"
                    : "text-[#69716D] hover:bg-[#F8F6F0] hover:text-[#20211F] border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#D9B061] rounded-r" />
                )}
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#B88A44]" : "text-[#87968A]"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E0D5] space-y-2">
          <div className="rounded-md bg-[#F8F6F0] border border-[#E5E0D5] p-3">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold text-[#3A3028]">
              <Activity className="h-3.5 w-3.5 text-[#B88A44]" />
              <span>10:1 COST POLICY</span>
            </div>
            <p className="mt-1 text-[11px] text-[#69716D] leading-relaxed">
              Wrong block = 10x missed fraud. Calibrated 3-way routing active.
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-[#69716D] hover:text-[#20211F] hover:bg-[#F8F6F0] transition-colors"
          >
            <Home className="h-3.5 w-3.5 text-[#B88A44]" />
            <span>Editorial Home</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#171717]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-xs bg-[#FFFFFF] border-r border-[#E8EDE9] flex flex-col z-10">
            <div className="flex items-center justify-between h-16 px-5 border-b border-[#E8EDE9]">
              <div className="flex items-center gap-2.5">
                <ReturnIQBrandMark className="h-7 w-7" />
                <span className="font-serif font-bold text-lg text-[#171717]">RETURNIQ</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#69716D] hover:text-[#171717]"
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
                        ? "bg-[#F8F8F4] text-[#171717] border border-[#E5D1A8]"
                        : "text-[#69716D] hover:bg-[#F8F8F4]"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-[#B99552]" : "text-[#69716D]"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-[#69716D] hover:bg-[#F8F8F4]"
              >
                <Home className="h-4 w-4 text-[#B99552]" />
                <span>Editorial Home</span>
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 relative z-10">
        <header className="sticky top-0 z-30 bg-[#FFFFFF]/92 backdrop-blur-md border-b border-[#E7E2D8] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#69716D] hover:bg-[#F8F8F4] hover:text-[#171717]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-base sm:text-lg font-semibold text-[#171717] truncate leading-tight tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#69716D] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[#278768]/30 bg-[#278768]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#278768]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#278768]" />
              MODEL ONLINE
            </span>
            <span className="hidden md:inline-flex items-center rounded-md border border-[#E5E0D5] bg-[#F8F6F0] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3A3028]">
              UV ENGINEERS · ZE2K26152
            </span>
            <Link
              href="/settings"
              className="p-2 rounded-md border border-[#E5E0D5] bg-[#FFFFFF] text-[#3A3028] hover:text-[#20211F] hover:border-[#D9B061] transition-colors"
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
