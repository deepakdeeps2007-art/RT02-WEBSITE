"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function PageTransition() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(true);
    const t = setTimeout(() => setActive(false), 320);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-[#E5E0D5] pointer-events-none"
    >
      <div className="h-full w-1/2 bg-gradient-to-r from-[#B88A44] via-[#D9B061] to-transparent animate-pulse" />
    </div>
  );
}
