"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  BrainCircuit,
  Cpu,
  Database,
  FileSearch,
  Home,
  LayoutDashboard,
  Menu,
  PackageCheck,
  Scale,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Command Centre", icon: LayoutDashboard },
  { href: "/returns", label: "Returns", icon: FileSearch },
  { href: "/analysis", label: "Analysis", icon: BrainCircuit },
  { href: "/fraud", label: "Risk Signals", icon: ShieldAlert },
  { href: "/fairness", label: "Fairness", icon: Scale },
  { href: "/quality", label: "Product Quality", icon: PackageCheck },
  { href: "/evaluation", label: "Evaluation", icon: BarChart3 },
  { href: "/data", label: "Data & CSV", icon: Database },
  { href: "/settings", label: "System Status", icon: Settings },
];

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
    <div className="min-h-screen flex bg-[#060810] text-[#F8FAFC] cyber-grid">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#090D18]/95 backdrop-blur border-r border-[#00E5FF]/15">
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#00E5FF]/15">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-md bg-[#111B2C] border border-[#00E5FF]/50 flex items-center justify-center text-[#00E5FF] shadow-[0_0_14px_rgba(0,229,255,0.22)]">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <div className="font-display font-bold text-[#F8FAFC] tracking-wide text-base leading-none">
                RETURNIQ
              </div>
              <div className="font-mono text-[10px] text-[#00E5FF] tracking-wider uppercase mt-0.5">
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
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#00E5FF] ${
                  active
                    ? "bg-[#172238] text-[#00E5FF] border border-[#00E5FF]/40 shadow-[0_0_16px_rgba(0,229,255,0.12)]"
                    : "text-[#94A3B8] hover:bg-[#111B2C] hover:text-[#F8FAFC] border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#00E5FF] rounded-r" />
                )}
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#00E5FF]" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#00E5FF]/15 space-y-2">
          <div className="rounded-md bg-[#111B2C] border border-[#8B5CF6]/30 p-3">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#67E8F9]">
              <Activity className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span>10:1 COST POLICY</span>
            </div>
            <p className="mt-1 text-[11px] text-[#94A3B8] leading-relaxed">
              Wrong block = 10x missed fraud. Calibrated 3-way neural triage active.
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-[#94A3B8] hover:text-[#00E5FF] hover:bg-[#111B2C]"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Overview / 3D Core</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-xs bg-[#090D18] border-r border-[#00E5FF]/20 flex flex-col z-10">
            <div className="flex items-center justify-between h-16 px-5 border-b border-[#00E5FF]/15">
              <span className="font-display font-bold text-lg text-[#00E5FF]">RETURNIQ</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium ${
                      active
                        ? "bg-[#172238] text-[#00E5FF] border border-[#00E5FF]/40"
                        : "text-[#94A3B8] hover:bg-[#111B2C]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-[#090D18]/90 backdrop-blur-md border-b border-[#00E5FF]/15 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#94A3B8] hover:bg-[#111B2C] hover:text-[#00E5FF]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#F8FAFC] truncate leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#94A3B8] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[#20C997]/35 bg-[#20C997]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#20C997]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#20C997] animate-pulse" />
              MODEL ONLINE
            </span>
            <span className="hidden md:inline-flex items-center rounded-md border border-[#00E5FF]/30 bg-[#111B2C] px-2.5 py-1 font-mono text-[11px] font-medium text-[#67E8F9]">
              UV ENGINEERS · ZE2K26152
            </span>
            <Link
              href="/settings"
              className="p-2 rounded-md border border-[#00E5FF]/20 bg-[#111B2C] text-[#94A3B8] hover:text-[#00E5FF] hover:border-[#00E5FF]/50"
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
