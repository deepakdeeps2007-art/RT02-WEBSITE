"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  BrainCircuit,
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
  { href: "/dashboard", label: "Operations Dashboard", icon: LayoutDashboard },
  { href: "/returns", label: "Return Requests", icon: FileSearch },
  { href: "/analysis", label: "Return Analysis", icon: BrainCircuit },
  { href: "/fraud", label: "Fraud Patterns", icon: ShieldAlert },
  { href: "/fairness", label: "Fairness Monitor", icon: Scale },
  { href: "/quality", label: "Size Intelligence", icon: PackageCheck },
  { href: "/evaluation", label: "Model Evaluation", icon: BarChart3 },
  { href: "/data", label: "Data & CSV Batch", icon: Database },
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
    <div className="min-h-screen flex bg-[#F1F6F4] text-[#202724]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#DCE5E1]">
        <div className="flex items-center justify-between h-16 px-5 border-b border-[#DCE5E1]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-[#202724] border border-[#D9B061] flex items-center justify-center text-[#D9B061] font-serif font-bold text-sm">
              RQ
            </div>
            <div>
              <div className="font-serif font-bold text-[#202724] tracking-wide text-base leading-none">
                RETURNIQ
              </div>
              <div className="text-[10px] text-[#68736F] font-medium tracking-wider uppercase mt-0.5">
                ZENITH&apos;26 · RT-02
              </div>
            </div>
          </Link>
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
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#D9B061]/20 text-[#202724] border border-[#D9B061]/50 font-semibold"
                    : "text-[#68736F] hover:bg-[#F1F6F4] hover:text-[#202724]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[#B68D3B]" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#DCE5E1] space-y-2">
          <div className="rounded-md bg-[#F1F6F4] border border-[#DCE5E1] p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#202724]">
              <Activity className="h-3.5 w-3.5 text-[#D9B061]" />
              <span>Cost-Sensitive Policy</span>
            </div>
            <p className="mt-1 text-[11px] text-[#68736F] leading-relaxed">
              1 Wrong Block : 10 Missed Frauds. Synthetic demo dataset active.
            </p>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-[#68736F] hover:text-[#202724] hover:bg-[#F1F6F4]"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Back to Product Overview</span>
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#202724]/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-xs bg-white border-r border-[#DCE5E1] flex flex-col z-10">
            <div className="flex items-center justify-between h-16 px-5 border-b border-[#DCE5E1]">
              <span className="font-serif font-bold text-lg text-[#202724]">RETURNIQ</span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#68736F] hover:text-[#202724]"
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
                        ? "bg-[#D9B061]/20 text-[#202724] border border-[#D9B061]/50"
                        : "text-[#68736F] hover:bg-[#F1F6F4]"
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
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#DCE5E1] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md text-[#68736F] hover:bg-[#F1F6F4]"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-[#202724] truncate leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#68736F] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-[#D9B061]/50 bg-[#D9B061]/15 px-2.5 py-1 text-xs font-medium text-[#202724]">
              Synthetic Demo Active
            </span>
            <span className="inline-flex items-center rounded-md border border-[#DCE5E1] bg-[#F1F6F4] px-2.5 py-1 text-xs font-medium text-[#68736F]">
              UV Engineers
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
